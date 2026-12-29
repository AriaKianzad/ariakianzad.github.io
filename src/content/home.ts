/**
 * Public-facing copy for Aria Kianzad's personal website.
 * First-person, precise and understated. No invented clients, outcomes or metrics.
 */

export const hero = {
  eyebrow: "Brand strategy / Brand positioning / Creative copywriting",
  titleLead: "Find the difference.",
  titleAccent: "Make it matter.",
  lede:
    "I'm Aria Kianzad, a brand strategist and creative copywriter. I help businesses identify what sets them apart, define a position they can credibly own, and express it through brand identity, messaging and content.",
  primaryCta: { label: "Start a conversation", href: "mailto:kianzadaria@gmail.com" },
  secondaryCta: { label: "Explore my approach", href: "/#method" },
  signals: [
    { number: "01", label: "Insight", note: "Understand the audience and category" },
    { number: "02", label: "Position", note: "Define a credible difference" },
    { number: "03", label: "Expression", note: "Make the position clear" },
  ],
} as const;

export const manifesto = {
  eyebrow: "A point of view",
  heading: "A brand needs a clear reason to be remembered.",
  body:
    "That reason starts with understanding the people it wants to reach, the category it competes in and the alternatives already available. From there, a brand can make deliberate choices about what it stands for and how it communicates.",
  closing: "Brands grow when they communicate with intention, not volume.",
} as const;

export const expertise = {
  eyebrow: "Where I work",
  heading: "Strategy first. Everything else follows.",
  intro:
    "Brand identity, messaging and content work best when they express the same strategic idea. I connect the decisions behind them, from audience insight and positioning to how a brand looks, sounds and communicates.",
  items: [
    {
      number: "01",
      code: "Discover",
      title: "Research & audience insight",
      body:
        "I look at customer behaviour, category expectations and competitors to understand what people need, what the market already offers and where a credible opportunity for difference exists.",
      tags: ["Consumer insight", "Market research", "Competitive analysis"],
    },
    {
      number: "02",
      code: "Define",
      title: "Positioning & brand identity",
      body:
        "I define the space a business or personal brand can credibly occupy, who it needs to matter to and what makes that position relevant. That direction guides the brand's identity, voice and place in the market.",
      tags: ["Brand positioning", "Brand identity", "Personal branding"],
    },
    {
      number: "03",
      code: "Express",
      title: "Content & communication",
      body:
        "I translate the strategy into a coherent communication system: core messaging, storytelling, content planning and copy that carries the brand's position across its channels.",
      tags: ["Content strategy", "Brand messaging", "SEO content strategy"],
    },
  ],
} as const;

export const method = {
  eyebrow: "How I work",
  heading: "The most important work happens before the first line.",
  intro:
    "Before recommending a direction, I need to understand the business, its audience and the decision the work needs to support. That context gives the strategy a sound basis before the first line, visual or campaign takes shape.",
  steps: [
    {
      number: "01",
      title: "Listen",
      body:
        "Understand the business, what it is trying to change, the constraints around it and the question the project needs to answer.",
      output: "The real problem",
    },
    {
      number: "02",
      title: "Investigate",
      body:
        "Examine audience behaviour, category conventions and competitors. Separate what the team assumes from what the evidence supports.",
      output: "A sharper view",
    },
    {
      number: "03",
      title: "Position",
      body:
        "Define the difference the brand can credibly own, who it matters to and the reasons that make it relevant.",
      output: "A clear direction",
    },
    {
      number: "04",
      title: "Express",
      body:
        "Translate that position into identity, messaging and communication the audience can recognise and understand.",
      output: "A coherent system",
    },
  ],
} as const;

export const rexoSection = {
  eyebrow: "Strategy put into practice",
  meta: "Founded in 2024",
  heading: "Strategy and creative work, in the same room.",
  body:
    "Mehrdad Kazemi Javan and I co-founded Rexo in 2024 to connect strategic thinking with creative execution. We begin by understanding the business, its audience and the difference it needs to communicate, then shape the work around that direction.",
  secondary:
    "Rexo works across brand strategy, creative direction, identity and campaigns. The scope follows the brief and the problem to solve.",
  diagram: [
    { number: "01", label: "Understand", note: "The business and its context" },
    { number: "02", label: "Position", note: "The difference worth owning" },
    { number: "03", label: "Express", note: "A clear and consistent presence" },
  ],
  ctas: [
    { label: "Rexo brand strategy", href: "https://rexo.agency/services/brand-strategy" },
    { label: "Rexo creative campaigns", href: "https://rexo.agency/services/creative-campaigns" },
  ],
} as const;

export const notes = {
  eyebrow: "Ideas in progress",
  heading: "Thinking is part of the work.",
  body:
    "My personal blog is where I explore brand strategy, marketing, communication, creativity, media and the ideas that shape how people understand brands and the world around them.",
  items: [
    {
      type: "Personal blog",
      title: "My personal blog",
      description:
        "Notes on brands, marketing, audience behaviour, creativity, media and culture, with a focus on the thinking behind the work.",
      href: "/blog/",
      action: "Read the blog",
    },
  ],
} as const;

export const about = {
  eyebrow: "A little context",
  heading: "Interested in how people make sense of things.",
  paragraphs: [
    "I'm Aria Kianzad, a brand strategist and creative copywriter. My work connects research, positioning and language: understanding how people see a business, deciding what it should stand for and making that direction clear in the way it communicates.",
    "I also work on personal brands, helping people clarify what they want to be known for and make their public communication consistent with that direction.",
    "I started out in technology and programming. That experience shaped how I approach problems: I look for patterns, question assumptions and try to understand the system before changing one of its parts. I bring the same habit of investigation to brand work.",
  ],
} as const;

export const contactSection = {
  eyebrow: "Start here",
  heading: "Have a brand decision to work through?",
  body:
    "Tell me what you're building, what feels unclear and what you need people to understand. We can work out whether research, positioning or creative communication is the right place to start.",
  email: "kianzadaria@gmail.com",
  cta: { label: "Email Me", href: "mailto:kianzadaria@gmail.com" },
  copyLabel: "Copy email",
} as const;

export const footer = {
  note: "Brand strategy / Positioning / Communication",
  copyright: "© 2027 Aria Kianzad. All rights reserved.",
} as const;
