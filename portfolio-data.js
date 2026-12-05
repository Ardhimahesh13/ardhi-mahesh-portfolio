/**
 * ============================================================================
 *  ARDHI MAHESH — PORTFOLIO DATA CONFIGURATION
 * ============================================================================
 *  How to edit your portfolio in the future:
 *  Option 1 (Visual Editor): Open `editor.html` in your browser, make changes,
 *           and click "Download portfolio-data.js" to replace this file.
 *  Option 2 (Code Editor):   Edit any text, URL, project, or experience below,
 *           save the file, and refresh `index.html`.
 *
 *  To update your Display Picture (DP):
 *  - Place your photo in the `assets/` folder (e.g. `assets/profile.jpg`)
 *    and set `avatarUrl: "assets/profile.jpg"`, OR upload an image via `editor.html`.
 *  - Leave `avatarUrl: ""` to display the styled monogram badge.
 * ============================================================================
 */

window.PORTFOLIO_DATA = {
  meta: {
    siteTitle: "Ardhi Mahesh — Generative AI & LLM Systems Engineer",
    availabilityBadge: "Open to AI / GenAI Engineering Roles",
    accentTheme: "cyan", // Options: "cyan", "emerald", "indigo", "amber"
    defaultColorMode: "dark" // Options: "dark", "light"
  },

  profile: {
    name: "Ardhi Mahesh",
    initials: "AM",
    headline: "Generative AI | LLM Applications | RAG | LangGraph",
    subheadline:
      "Building production-grade multi-agent workflows, Corrective & Self-RAG systems, and cloud-deployed FastAPI backends — backed by 4.7 years of enterprise HP incident operations.",
    location: "Hyderabad, Telangana, India",
    phone: "+91 89848 74751",
    email: "Ardhimahesh96@gmail.com",
    avatarUrl: "", // Example: "assets/profile.jpg" or upload via editor.html
    resumeUrl: "", // Optional: place your PDF in assets/resume.pdf and set "assets/resume.pdf"
    summary:
      "AI/ML and Generative AI practitioner with hands-on experience building LLM-powered applications, Retrieval-Augmented Generation (RAG) pipelines, and multi-agent workflows using Python, LangChain, LangGraph, and FastAPI. Experienced in developing document-ingestion and knowledge-retrieval pipelines, structured LLM outputs, workflow evaluation, and cloud-based deployments using AWS, Docker, and CI/CD. Brings 4.7 years of corporate experience at Hewlett Packard (HP) in technical support, incident handling, troubleshooting, and customer operations.",
    stats: [
      { value: "4.7 Yrs", label: "HP Enterprise Ops & RCA" },
      { value: "LangGraph", label: "Multi-Agent & Self-RAG" },
      { value: "AWS + CI/CD", label: "Docker & EC2 Deployments" }
    ]
  },

  links: {
    linkedin: "https://www.linkedin.com/in/your-linkedin-profile",
    github: "https://github.com/your-github-username",
    extraLinks: [
      // Add any other links you want in the future (e.g. HuggingFace, Medium, X/Twitter):
      // { label: "Hugging Face", url: "https://huggingface.co/your-handle", icon: "sparkles" }
    ]
  },

  projects: [
    {
      id: "sentinel-rca",
      title: "SentinelRCA",
      subtitle: "Autonomous IT Incident Triage & Root-Cause Analysis Engine",
      category: "Multi-Agent Systems",
      affiliation: "Independent Project",
      featured: true,
      githubUrl: "https://github.com/your-github-username/SentinelRCA",
      liveUrl: "",
      summary:
        "Parallel multi-agent LangGraph engine that ingests incident logs, classifies severity, retrieves runbooks from Pinecone, enforces Pydantic v2 structured synthesis with tiered LLM routing, and gates remediation behind Human-in-the-Loop safety review.",
      pipelineSteps: [
        { step: "01", name: "Log Ingestion", detail: "Structured log-signal extraction" },
        { step: "02", name: "Parallel LangGraph", detail: "Severity triage + Pinecone runbooks" },
        { step: "03", name: "Tiered LLM Routing", detail: "Groq JSON-mode + Pydantic v2" },
        { step: "04", name: "HITL Safety Gate", detail: "Engineer review before remediation" },
        { step: "05", name: "SSE + EC2 CI/CD", detail: "FastAPI stream + LangSmith tracing" }
      ],
      highlights: [
        "Designed a parallel multi-agent LangGraph workflow to process incident logs, classify severity, and retrieve relevant runbooks from Pinecone alongside structured log-signal analysis.",
        "Implemented tiered LLM routing for lightweight triage and higher-capability root-cause synthesis, with JSON-mode outputs and Pydantic v2 validation for structured responses.",
        "Added a Human-in-the-Loop approval step and safety-review workflow so proposed remediation actions require engineer review before inclusion in the incident report.",
        "Built a FastAPI backend with Server-Sent Events (SSE) for streaming workflow updates; added LangSmith tracing and containerized deployment to AWS EC2 through GitHub Actions CI/CD."
      ],
      techStack: [
        "Python",
        "LangGraph",
        "LangChain",
        "FastAPI",
        "Groq LLMs",
        "Pinecone",
        "Pydantic v2",
        "LangSmith",
        "Docker",
        "GitHub Actions",
        "AWS EC2"
      ]
    },
    {
      id: "enterprise-incident-copilot",
      title: "Enterprise Incident Co-Pilot",
      subtitle: "Self-RAG & Corrective RAG Incident Response System",
      category: "Self-RAG / CRAG",
      affiliation: "Developed with Guidance",
      featured: true,
      githubUrl: "https://github.com/your-github-username/Enterprise-Incident-CoPilot",
      liveUrl: "",
      summary:
        "Stateful AI incident-response co-pilot combining Corrective RAG (document relevance grading, query rewriting, Tavily web fallback) with Self-RAG grounding/usefulness verification and SQLite conversation checkpointing.",
      pipelineSteps: [
        { step: "01", name: "Production Issue", detail: "Multi-turn query + SQLite state" },
        { step: "02", name: "Vector Retrieval", detail: "Sentence Transformers + Pinecone" },
        { step: "03", name: "CRAG Grader", detail: "Relevance check & query rewrite" },
        { step: "04", name: "Tavily Fallback", detail: "Web search if context insufficient" },
        { step: "05", name: "Self-RAG Eval", detail: "Grounding & usefulness verification" }
      ],
      highlights: [
        "Developed an AI-powered incident-response application that analyzes production issues, retrieves internal runbooks, and generates context-aware troubleshooting recommendations.",
        "Built a Corrective RAG (CRAG) pipeline with document-relevance grading, query rewriting, and Tavily web-search fallback when retrieved internal context is insufficient.",
        "Integrated Self-RAG evaluation checks to assess response grounding and usefulness before returning recommendations.",
        "Implemented SQLite-backed conversation checkpointing for stateful, multi-turn workflows and added execution-level observability across workflow nodes.",
        "Configured CPU-oriented deployment and packaged the application with Docker; automated deployment to AWS EC2 using GitHub Actions, including runtime secret injection and container restart policies."
      ],
      techStack: [
        "Python",
        "LangGraph",
        "FastAPI",
        "Sentence Transformers",
        "Pinecone",
        "Groq",
        "Tavily",
        "SQLite",
        "Docker",
        "GitHub Actions",
        "AWS EC2"
      ]
    }
  ],

  skills: [
    {
      category: "Generative AI",
      icon: "cpu",
      items: ["LLMs", "RAG", "Self-RAG", "Corrective RAG (CRAG)", "LangChain", "LangGraph"]
    },
    {
      category: "AI Tools & Observability",
      icon: "activity",
      items: ["Groq", "Cohere Embeddings", "Ollama", "Tavily", "LangSmith", "Boto3"]
    },
    {
      category: "Backend & Applications",
      icon: "server",
      items: ["FastAPI", "Streamlit", "Pydantic"]
    },
    {
      category: "Databases & Vector Search",
      icon: "database",
      items: ["Pinecone", "PostgreSQL", "SQLite"]
    },
    {
      category: "Cloud & DevOps",
      icon: "cloud",
      items: ["AWS EC2", "AWS S3", "Docker", "GitHub Actions", "CI/CD"]
    },
    {
      category: "Machine Learning",
      icon: "layers",
      items: ["Machine Learning fundamentals", "Deep Learning", "Scikit-learn", "Sentence Transformers"]
    },
    {
      category: "Programming & Data",
      icon: "code",
      items: ["Python", "Pandas", "SQL (Beginner)"]
    }
  ],

  experience: [
    {
      id: "ai-transition",
      role: "Professional Development & Independent AI Projects",
      company: "AI / ML & Generative AI Engineering",
      client: "",
      period: "April 2024 – Present",
      type: "AI Engineering",
      highlights: [
        "Focused on transitioning into AI/ML and Generative AI through independent technical learning and application development.",
        "Built and explored LLM-powered applications, RAG pipelines, document ingestion, vector retrieval, and agentic workflows using Python and modern AI frameworks.",
        "Practised deploying containerized applications and backend services using FastAPI, Docker, AWS EC2, S3, and GitHub Actions.",
        "Developed practical familiarity with LLM observability and workflow tracing using LangSmith."
      ]
    },
    {
      id: "hp-l2",
      role: "Customer Solution Associate, L2",
      company: "Hewlett Packard (HP)",
      client: "",
      period: "October 2023 – April 2024",
      type: "Enterprise Support",
      highlights: [
        "Handled Level 2 technical escalations, investigated customer-reported issues, and coordinated resolution with relevant support teams.",
        "Managed incident and support cases, performed troubleshooting and root-cause analysis, and maintained process documentation."
      ]
    },
    {
      id: "j2w-l1a",
      role: "L1A Technical Support Engineer",
      company: "Joules to Watts Business Solutions",
      client: "Client: Hewlett Packard (HP)",
      period: "September 2019 – October 2023",
      type: "Enterprise Support",
      highlights: [
        "Provided technical support and troubleshooting for customer issues, managing cases through resolution and escalation when required.",
        "Tracked support tickets against Service Level Agreements (SLAs) and maintained incident records and operational reports."
      ]
    }
  ],

  education: [
    {
      degree: "Master of Business Administration (MBA)",
      field: "Information Technology and System Management",
      institution: "NMIMS, Mumbai",
      period: "2020 – 2022",
      score: ""
    },
    {
      degree: "Bachelor of Technology (B.Tech)",
      field: "Computer Science and Engineering",
      institution: "Vignan Institute of Technology and Management",
      period: "2015 – 2019",
      score: "CGPA: 7.8/10"
    }
  ],

  certifications: [
    {
      title: "Advanced Data Science with Python",
      issuer: "NASSCOM"
    },
    {
      title: "Data Science Training",
      issuer: "Innomatics Research Labs"
    }
  ]
};
