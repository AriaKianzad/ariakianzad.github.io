#!/usr/bin/env python3
"""Verify the generated XML sitemap against the static export before deployment."""

import argparse
from collections import Counter
import re
import xml.etree.ElementTree as ET
from datetime import date, datetime
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

NAMESPACE = "http://www.sitemaps.org/schemas/sitemap/0.9"
MAX_BYTES = 50 * 1024 * 1024
MAX_URLS = 50_000
MAX_LOC_LENGTH = 2_048


class PageMetadataParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.canonicals = []
        self.robots = []

    def handle_starttag(self, tag, attrs):
        values = {key.lower(): (value or "") for key, value in attrs}
        if tag.lower() == "link":
            rel = {token.lower() for token in values.get("rel", "").split()}
            if "canonical" in rel:
                self.canonicals.append(values.get("href", "").strip())
        elif tag.lower() == "meta":
            name = values.get("name", "").strip().lower()
            if name in {"robots", "googlebot"}:
                self.robots.append(values.get("content", ""))


def fail(message):
    raise SystemExit("Sitemap validation failed: " + message)


def valid_lastmod(value):
    value = value.strip()
    try:
        if re.fullmatch(r"\d{4}-\d{2}-\d{2}", value):
            date.fromisoformat(value)
            return True
        if re.fullmatch(
            r"\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})",
            value,
        ):
            datetime.fromisoformat(value.replace("Z", "+00:00"))
            return True
    except ValueError:
        pass
    return False


def exported_html_path(export_root, url_path):
    decoded_path = unquote(url_path or "/")
    if not decoded_path.startswith("/") or "\\" in decoded_path:
        fail("URL path is not a safe absolute site path: " + url_path)

    relative_path = decoded_path.lstrip("/")
    if not relative_path:
        relative_path = "index.html"
    elif decoded_path.endswith("/"):
        relative_path = relative_path.rstrip("/") + "/index.html"
    elif not relative_path.endswith(".html"):
        relative_path += "/index.html"

    target = (export_root / relative_path).resolve()
    try:
        target.relative_to(export_root)
    except ValueError:
        fail("URL resolves outside the static export: " + url_path)
    return target


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--site-url", required=True, help="Canonical site origin, e.g. https://example.com")
    parser.add_argument("--root", default="out", help="Static export directory (default: out)")
    args = parser.parse_args()

    site = urlsplit(args.site_url.rstrip("/") + "/")
    if site.scheme != "https" or not site.hostname or site.username or site.password:
        fail("--site-url must be a plain HTTPS origin")
    if site.path != "/" or site.query or site.fragment:
        fail("--site-url must not include a path, query, or fragment")
    expected_origin = (site.scheme + "://" + site.netloc).lower()
    expected_book_url = expected_origin + "/Mian-e-Ma/"

    export_root = Path(args.root).resolve()
    sitemap_path = export_root / "sitemap.xml"
    robots_path = export_root / "robots.txt"
    if not sitemap_path.is_file():
        fail("out/sitemap.xml is missing")
    if not robots_path.is_file():
        fail("out/robots.txt is missing")

    raw = sitemap_path.read_bytes()
    if len(raw) > MAX_BYTES:
        fail("uncompressed XML exceeds the 50 MiB protocol limit")
    if b"\x00" in raw:
        fail("XML must be UTF-8 encoded")

    try:
        xml_text = raw.decode("utf-8-sig")
    except UnicodeDecodeError as error:
        fail("XML is not valid UTF-8: " + str(error))
    if re.search(r"<!\s*(?:DOCTYPE|ENTITY)", xml_text, re.IGNORECASE):
        fail("DTD and entity declarations are not allowed")

    try:
        document = ET.fromstring(xml_text)
    except ET.ParseError as error:
        fail("malformed XML: " + str(error))

    if document.tag != "{" + NAMESPACE + "}urlset":
        fail("root must be the standard sitemap-protocol urlset element")

    entries = list(document)
    if not entries:
        fail("sitemap contains no URL entries")
    if len(entries) > MAX_URLS:
        fail("sitemap exceeds the 50,000 URL limit")

    locations = []
    for row_number, entry in enumerate(entries, start=1):
        if entry.tag != "{" + NAMESPACE + "}url":
            fail("unexpected root child at row " + str(row_number))

        loc_nodes = entry.findall("{" + NAMESPACE + "}loc")
        if len(loc_nodes) != 1 or len(list(loc_nodes[0])) != 0:
            fail("row " + str(row_number) + " must contain exactly one plain-text loc")
        location = (loc_nodes[0].text or "").strip()
        if not location or len(location) >= MAX_LOC_LENGTH or re.search(r"\s", location):
            fail("row " + str(row_number) + " has an empty, oversized, or whitespace-containing loc")

        try:
            parts = urlsplit(location)
            _ = parts.port
        except ValueError as error:
            fail("row " + str(row_number) + " has an invalid URL: " + str(error))
        if (
            parts.scheme != "https"
            or not parts.hostname
            or parts.username is not None
            or parts.password is not None
            or parts.fragment
        ):
            fail("row " + str(row_number) + " loc must be an absolute HTTPS URL without credentials or fragment")
        actual_origin = (parts.scheme + "://" + parts.netloc).lower()
        if actual_origin != expected_origin:
            fail("row " + str(row_number) + " points outside the configured site origin: " + location)

        lastmod_nodes = entry.findall("{" + NAMESPACE + "}lastmod")
        if len(lastmod_nodes) > 1:
            fail("row " + str(row_number) + " contains more than one lastmod")
        if lastmod_nodes:
            lastmod = lastmod_nodes[0]
            if len(list(lastmod)) or not valid_lastmod(lastmod.text or ""):
                fail("row " + str(row_number) + " contains an invalid W3C lastmod value")

        locations.append(location)

        target = exported_html_path(export_root, parts.path)
        if not target.is_file():
            fail("row " + str(row_number) + " has no matching exported HTML file: " + str(target.relative_to(export_root)))

        try:
            page_html = target.read_text(encoding="utf-8")
        except (OSError, UnicodeDecodeError) as error:
            fail("could not read exported page for " + location + ": " + str(error))

        metadata = PageMetadataParser()
        metadata.feed(page_html)
        metadata.close()
        if len(metadata.canonicals) != 1:
            fail("page must have exactly one canonical link: " + location)
        if metadata.canonicals[0] != location:
            fail("sitemap loc and page canonical disagree: " + location + " != " + metadata.canonicals[0])

        directives = {
            item.strip().lower().split(":", 1)[0]
            for content in metadata.robots
            for item in content.split(",")
            if item.strip()
        }
        if directives.intersection({"noindex", "none"}):
            fail("sitemap includes a page marked noindex: " + location)

    duplicates = sorted(url for url, count in Counter(locations).items() if count > 1)
    if duplicates:
        fail("duplicate locations: " + ", ".join(duplicates))

    if expected_book_url not in locations:
        fail("the /Mian-e-Ma/ landing page is missing from the sitemap")

    robots_text = robots_path.read_text(encoding="utf-8-sig")
    declarations = re.findall(r"^\s*Sitemap:\s*(\S+)", robots_text, flags=re.IGNORECASE | re.MULTILINE)
    expected_sitemap_url = expected_origin + "/sitemap.xml"
    if expected_sitemap_url not in declarations:
        fail("robots.txt does not declare " + expected_sitemap_url)

    print(
        "Sitemap OK: "
        + str(len(locations))
        + " unique same-origin HTTPS URL(s); valid XML, namespace and lastmod; "
        + "all destinations exist in the export, have matching canonical tags, "
        + "and are not marked noindex; robots.txt declares the sitemap."
    )


if __name__ == "__main__":
    main()
