// Every certificate on the site. One list: the page renders it and Hamo counts it.
import { Award, Bot, Brain, Cloud, Code, Cog, Cpu, Database, Eye, Gauge, Layers, MessageSquare, Rocket, Sparkles, TrendingUp, Workflow } from "lucide-react"

export type Certification = {
  title: string
  issuer: string
  period: string
  description: string
  icon: typeof Award
  certificateUrl: string | null
  verifyUrl: string | null
  /** Set on a course that is one module of a specialisation or professional certificate above it. */
  group?: string
}

export const certifications: Certification[] = [
  // ═══════ Flagship Professional Certificates ═══════
  {
    title: "IBM AI Engineering Professional Certificate",
    issuer: "IBM / Coursera",
    period: "May 2026",
    description: "Rigorous 13-course professional certificate covering machine learning, deep learning, neural networks, generative AI, LLMs, transformers, and AI agents with hands-on model deployment.",
    icon: Award,
    certificateUrl: "/cert-ibm-ai-engineering-pro.pdf",
    verifyUrl: "https://coursera.org/verify/professional-cert/MW0S92MWY4XF"
  },
  {
    title: "Generative AI Professional Program",
    issuer: "DEPI",
    period: "Nov 2025 - Jun 2026",
    description: "DEPI program covering LLMs, RAG systems, agentic AI, prompt engineering, and end-to-end production deployment of generative AI applications. No DEPI certificate document is held for this program, so there is no certificate link.",
    icon: Brain,
    certificateUrl: null,
    verifyUrl: null
  },
  {
    title: "Machine Learning Specialization",
    issuer: "DeepLearning.AI / Stanford",
    period: "Oct 2025",
    description: "3-course specialization by Andrew Ng covering supervised learning, unsupervised learning, recommender systems, and reinforcement learning with hands-on model building.",
    icon: Brain,
    certificateUrl: "/Coursera-K2UKWZ4APRL6.pdf",
    verifyUrl: "https://coursera.org/verify/specialization/K2UKWZ4APRL6"
  },
  {
    title: "AI Engineering Specialization",
    issuer: "Scrimba / Coursera",
    period: "Mar 2026",
    description: "9-course specialization covering the OpenAI suite, LangChain, RAG, vector databases, AI agents, and the Model Context Protocol (MCP).",
    icon: Bot,
    certificateUrl: "/Coursera-KA9W2QX9ME4U.pdf",
    verifyUrl: "https://coursera.org/verify/specialization/KA9W2QX9ME4U"
  },
  {
    title: "AWS AI Practitioner Certificate",
    issuer: "Manara",
    period: "Feb 2026",
    description: "Manara certificate of completion for the AWS AI Practitioner learning path, dated 21 February 2026. A learning-path completion, not an AWS-issued certification exam.",
    icon: Cloud,
    certificateUrl: "/AWS_AIPractitionerCertificate.png",
    verifyUrl: null
  },

  // ═══════ Deep Learning Specialization - DeepLearning.AI ═══════
  {
    title: "Deep Learning Specialization",
    issuer: "DeepLearning.AI / Coursera",
    period: "Jun 2026",
    description: "5-course specialization by Andrew Ng covering the foundations of deep learning: neural networks, hyperparameter tuning and optimization, ML strategy, convolutional networks for computer vision, and sequence models (RNNs, LSTMs, Transformers) that power modern LLMs.",
    icon: Cpu,
    certificateUrl: "/Coursera-NANC9WTEWYDL.pdf",
    verifyUrl: "https://coursera.org/verify/specialization/NANC9WTEWYDL"
  },
  {
    title: "Neural Networks and Deep Learning",
    group: "Deep Learning Specialization",
    issuer: "DeepLearning.AI / Coursera",
    period: "May 2026",
    description: "Foundational deep learning course covering neural network architecture, forward and backpropagation, and vectorized implementation from scratch.",
    icon: Cpu,
    certificateUrl: "/Coursera-CTGWDS950MKC.pdf",
    verifyUrl: "https://coursera.org/verify/CTGWDS950MKC"
  },
  {
    title: "Improving Deep Neural Networks: Hyperparameter Tuning, Regularization & Optimization",
    group: "Deep Learning Specialization",
    issuer: "DeepLearning.AI / Coursera",
    period: "May 2026",
    description: "Advanced techniques for tuning, regularizing, and optimizing deep neural networks, including initialization, batch normalization, and Adam optimization.",
    icon: Gauge,
    certificateUrl: "/Coursera-Z7KTIV7G08FZ.pdf",
    verifyUrl: "https://coursera.org/verify/Z7KTIV7G08FZ"
  },
  {
    title: "Structuring Machine Learning Projects",
    group: "Deep Learning Specialization",
    issuer: "DeepLearning.AI / Coursera",
    period: "May 2026",
    description: "Strategic course on building production ML systems - train/dev/test splits, error analysis, data distribution mismatch, and end-to-end learning workflows.",
    icon: Workflow,
    certificateUrl: "/Coursera-S5DD3AFNRB3L.pdf",
    verifyUrl: "https://coursera.org/verify/S5DD3AFNRB3L"
  },
  {
    title: "Convolutional Neural Networks",
    group: "Deep Learning Specialization",
    issuer: "DeepLearning.AI / Coursera",
    period: "June 2026",
    description: "Hands-on CNN course covering visual recognition, residual networks, object detection, face recognition, and neural style transfer for computer vision.",
    icon: Eye,
    certificateUrl: "/Coursera-YUJETL39JUMZ.pdf",
    verifyUrl: "https://coursera.org/verify/YUJETL39JUMZ"
  },
  {
    title: "Sequence Models",
    group: "Deep Learning Specialization",
    issuer: "DeepLearning.AI / Coursera",
    period: "June 2026",
    description: "Deep learning for sequential data - RNNs, GRUs, LSTMs, attention mechanisms, and the Transformer architecture that powers modern LLMs.",
    icon: Layers,
    certificateUrl: "/Coursera-HHEB3VS9FIJC.pdf",
    verifyUrl: "https://coursera.org/verify/HHEB3VS9FIJC"
  },

  // ═══════ IBM Generative AI & Deep Learning Courses ═══════
  {
    title: "Machine Learning with Python",
    group: "IBM AI Engineering Professional Certificate",
    issuer: "IBM / Coursera",
    period: "Apr 2026",
    description: "Comprehensive course covering supervised and unsupervised machine learning algorithms, classification, regression, and clustering using Python and Scikit-learn.",
    icon: Brain,
    certificateUrl: "/cert-machine-learning-python-ibm.pdf",
    verifyUrl: "https://coursera.org/verify/U79HGNZL84DQ"
  },
  {
    title: "Introduction to Deep Learning & Neural Networks with Keras",
    group: "IBM AI Engineering Professional Certificate",
    issuer: "IBM / Coursera",
    period: "Apr 2026",
    description: "Foundational course on deep learning concepts, neural network architectures, and building trainable models using the Keras API.",
    icon: Brain,
    certificateUrl: "/cert-intro-dl-neural-networks-keras.pdf",
    verifyUrl: "https://coursera.org/verify/9IA9AJ2BHUDQ"
  },
  {
    title: "Introduction to Neural Networks and PyTorch",
    group: "IBM AI Engineering Professional Certificate",
    issuer: "IBM / Coursera",
    period: "May 2026",
    description: "Hands-on course covering neural network fundamentals and practical model implementation using the PyTorch framework for AI research.",
    icon: Cpu,
    certificateUrl: "/cert-intro-neural-networks-pytorch.pdf",
    verifyUrl: "https://coursera.org/verify/ORVGWOJ5SF3V"
  },
  {
    title: "Deep Learning with PyTorch",
    group: "IBM AI Engineering Professional Certificate",
    issuer: "IBM / Coursera",
    period: "May 2026",
    description: "Advanced deep learning techniques and production-grade model building using PyTorch, including custom datasets and transfer learning workflows.",
    icon: Cpu,
    certificateUrl: "/cert-dl-pytorch.pdf",
    verifyUrl: "https://coursera.org/verify/VOBNR11IEJFP"
  },
  {
    title: "Deep Learning with Keras and TensorFlow",
    group: "IBM AI Engineering Professional Certificate",
    issuer: "IBM / Coursera",
    period: "May 2026",
    description: "Comprehensive course on building and training deep learning models using the Keras and TensorFlow frameworks for scalable AI systems.",
    icon: Brain,
    certificateUrl: "/cert-dl-keras-tensorflow.pdf",
    verifyUrl: "https://coursera.org/verify/J3AG39R9KN19"
  },
  {
    title: "AI Capstone Project with Deep Learning",
    group: "IBM AI Engineering Professional Certificate",
    issuer: "IBM / Coursera",
    period: "May 2026",
    description: "Capstone project applying deep learning skills end-to-end to solve a real-world AI challenge, from data pipeline to trained and evaluated model.",
    icon: Rocket,
    certificateUrl: "/cert-ai-capstone-deep-learning.pdf",
    verifyUrl: "https://coursera.org/verify/6XEL75XUDVWO"
  },
  {
    title: "Generative AI Foundational Models for NLP & Language Understanding",
    group: "IBM AI Engineering Professional Certificate",
    issuer: "IBM / Coursera",
    period: "May 2026",
    description: "Course on foundational generative AI models for natural language processing, language representation, and transformer-based understanding.",
    icon: MessageSquare,
    certificateUrl: "/cert-gen-ai-foundational-models-nlp.pdf",
    verifyUrl: "https://coursera.org/verify/UHDL3UISTU3A"
  },
  {
    title: "Generative AI Language Modeling with Transformers",
    group: "IBM AI Engineering Professional Certificate",
    issuer: "IBM / Coursera",
    period: "May 2026",
    description: "Advanced course on generative AI language modeling techniques using transformer architectures for text generation and understanding.",
    icon: Sparkles,
    certificateUrl: "/cert-gen-ai-language-modeling-transformers.pdf",
    verifyUrl: "https://coursera.org/verify/VCAE9IAGFC4Y"
  },
  {
    title: "Generative AI and LLMs: Architecture and Data Preparation",
    group: "IBM AI Engineering Professional Certificate",
    issuer: "IBM / Coursera",
    period: "May 2026",
    description: "In-depth course on large language model architectures, training data pipelines, and generative AI system design for production.",
    icon: Layers,
    certificateUrl: "/cert-gen-ai-llms-architecture.pdf",
    verifyUrl: "https://coursera.org/verify/GGP8IG8M8RQ2"
  },
  {
    title: "Generative AI Engineering and Fine-Tuning Transformers",
    group: "IBM AI Engineering Professional Certificate",
    issuer: "IBM / Coursera",
    period: "May 2026",
    description: "Practical course on engineering generative AI solutions and fine-tuning transformer models for domain-specific applications.",
    icon: Cog,
    certificateUrl: "/cert-gen-ai-engineering-transformers.pdf",
    verifyUrl: "https://coursera.org/verify/I74ORD2QWJNB"
  },
  {
    title: "Generative AI Advanced Fine-Tuning for LLMs",
    group: "IBM AI Engineering Professional Certificate",
    issuer: "IBM / Coursera",
    period: "May 2026",
    description: "Advanced techniques for fine-tuning large language models, including Parameter-Efficient Fine-Tuning (PEFT), LoRA, and RLHF methods.",
    icon: TrendingUp,
    certificateUrl: "/cert-gen-ai-fine-tuning-llms.pdf",
    verifyUrl: "https://coursera.org/verify/G6BGF0RXM8UZ"
  },
  {
    title: "Fundamentals of AI Agents Using RAG and LangChain",
    group: "IBM AI Engineering Professional Certificate",
    issuer: "IBM / Coursera",
    period: "May 2026",
    description: "Course on building autonomous AI agents using Retrieval-Augmented Generation pipelines and the LangChain framework for tool-using LLMs.",
    icon: Bot,
    certificateUrl: "/cert-ai-agents-rag-langchain.pdf",
    verifyUrl: "https://coursera.org/verify/RWIMWPQSJ2YL"
  },
  {
    title: "Project: Generative AI Applications with RAG and LangChain",
    group: "IBM AI Engineering Professional Certificate",
    issuer: "IBM / Coursera",
    period: "May 2026",
    description: "Hands-on capstone building a production generative AI application using a complete RAG pipeline and LangChain orchestration.",
    icon: Rocket,
    certificateUrl: "/cert-gen-ai-rag-langchain-project.pdf",
    verifyUrl: "https://coursera.org/verify/05ZHA5PO3OJ4"
  },

  // ═══════ Andrew Ng ML Specialization Courses ═══════
  {
    title: "Advanced Learning Algorithms",
    group: "Machine Learning Specialization",
    issuer: "DeepLearning.AI / Stanford",
    period: "Oct 2025",
    description: "Course covering neural networks, decision trees, and best practices for building, training, and tuning machine learning models.",
    icon: TrendingUp,
    certificateUrl: "/Coursera-7KHL0EX5HTK6.pdf",
    verifyUrl: "https://coursera.org/verify/7KHL0EX5HTK6"
  },
  {
    title: "Unsupervised Learning, Recommenders & Reinforcement Learning",
    group: "Machine Learning Specialization",
    issuer: "DeepLearning.AI / Stanford",
    period: "Oct 2025",
    description: "Advanced ML course covering clustering, anomaly detection, recommender systems, and reinforcement learning techniques.",
    icon: TrendingUp,
    certificateUrl: "/Coursera-VTHCGLVU4BQP.pdf",
    verifyUrl: "https://coursera.org/verify/VTHCGLVU4BQP"
  },
  {
    title: "Supervised Machine Learning: Regression and Classification",
    group: "Machine Learning Specialization",
    issuer: "DeepLearning.AI / Stanford",
    period: "Sep 2025",
    description: "Foundational machine learning course covering linear and logistic regression, gradient descent, regularization and classification, the first course of the Machine Learning Specialization.",
    icon: TrendingUp,
    certificateUrl: "/Coursera-4GPL13ELTY4Q.pdf",
    verifyUrl: "https://coursera.org/verify/4GPL13ELTY4Q"
  },

  // ═══════ Scrimba AI Engineering Specialization Courses ═══════
  {
    title: "Learn AI Agents",
    group: "AI Engineering Specialization",
    issuer: "Scrimba / Coursera",
    period: "Mar 2026",
    description: "Comprehensive course on designing and building autonomous AI agents with modern frameworks, tool use, and multi-step reasoning.",
    icon: Bot,
    certificateUrl: "/Coursera-9LXRFGOHE9Y8.pdf",
    verifyUrl: "https://coursera.org/verify/9LXRFGOHE9Y8"
  },
  {
    title: "Build AI Apps with LangChain.js",
    group: "AI Engineering Specialization",
    issuer: "Scrimba / Coursera",
    period: "Mar 2026",
    description: "Practical course on building production AI applications using the LangChain.js framework for chaining LLMs, tools, and memory.",
    icon: Code,
    certificateUrl: "/Coursera-GQ84048LIJG7.pdf",
    verifyUrl: "https://coursera.org/verify/GQ84048LIJG7"
  },
  {
    title: "Learn OpenAI's Assistant API",
    group: "AI Engineering Specialization",
    issuer: "Scrimba / Coursera",
    period: "Mar 2026",
    description: "Hands-on training with OpenAI's Assistant API for building intelligent conversational agents with function calling and code execution.",
    icon: MessageSquare,
    certificateUrl: "/Coursera-RWD0Q1ORABUQ.pdf",
    verifyUrl: "https://coursera.org/verify/RWD0Q1ORABUQ"
  },
  {
    title: "Intro to DALL.E and GPT Vision",
    group: "AI Engineering Specialization",
    issuer: "Scrimba / Coursera",
    period: "Mar 2026",
    description: "Course covering DALL.E image generation and GPT Vision for building multimodal AI applications that understand images and text.",
    icon: Eye,
    certificateUrl: "/Coursera-9CJFM7RPO753.pdf",
    verifyUrl: "https://coursera.org/verify/9CJFM7RPO753"
  },
  {
    title: "Intro to Model Context Protocol (MCP)",
    group: "AI Engineering Specialization",
    issuer: "Scrimba / Coursera",
    period: "Mar 2026",
    description: "Introduction to the Model Context Protocol for securely connecting AI models with external tools, data sources, and services.",
    icon: Cpu,
    certificateUrl: "/Coursera-AXMGLBYIMYJF.pdf",
    verifyUrl: "https://coursera.org/verify/AXMGLBYIMYJF"
  },
  {
    title: "RAG with Embeddings & Vector Databases",
    group: "AI Engineering Specialization",
    issuer: "Scrimba / Coursera",
    period: "Mar 2026",
    description: "Comprehensive course on Retrieval-Augmented Generation, embeddings, and vector databases for building accurate, knowledge-grounded AI.",
    icon: Database,
    certificateUrl: "/Coursera-D6ZYH0HP6SM3.pdf",
    verifyUrl: "https://coursera.org/verify/D6ZYH0HP6SM3"
  },
  {
    title: "Intro to AI Engineering",
    group: "AI Engineering Specialization",
    issuer: "Scrimba / Coursera",
    period: "Mar 2026",
    description: "Foundational course introducing AI engineering concepts, the modern toolchain, and best practices for building AI-powered applications.",
    icon: Rocket,
    certificateUrl: "/Coursera-29TTEDKUJRP1.pdf",
    verifyUrl: "https://coursera.org/verify/29TTEDKUJRP1"
  },
  {
    title: "Open-source AI Models",
    group: "AI Engineering Specialization",
    issuer: "Scrimba / Coursera",
    period: "Mar 2026",
    description: "Course covering open-source AI models - selection, deployment, and integration into production applications as cost-effective alternatives.",
    icon: Code,
    certificateUrl: "/Coursera-AWWBPIHIVH5S.pdf",
    verifyUrl: "https://coursera.org/verify/AWWBPIHIVH5S"
  },
  {
    title: "Deploy AI Apps with Cloudflare",
    group: "AI Engineering Specialization",
    issuer: "Scrimba / Coursera",
    period: "Mar 2026",
    description: "Practical course on deploying AI applications using Cloudflare's edge computing platform and serverless functions for low-latency inference.",
    icon: Cloud,
    certificateUrl: "/Coursera-PTC1WJO0Y35E.pdf",
    verifyUrl: "https://coursera.org/verify/PTC1WJO0Y35E"
  },
  {
    title: "AI Workflow: Business Priorities & Data Ingestion",
    issuer: "IBM / Coursera",
    period: "Mar 2026",
    description: "Enterprise-focused course on AI workflows, business alignment, and data ingestion strategies for delivering impactful AI projects.",
    icon: Workflow,
    certificateUrl: "/Coursera-7EZ36W89PBT4.pdf",
    verifyUrl: "https://coursera.org/verify/7EZ36W89PBT4"
  },

  // ═══════ Additional Specialized AI Credentials ═══════
  {
    title: "Multimodal GenAI & RAG Applications",
    issuer: "DeepLearning.AI",
    period: "2025",
    description: "Advanced course on building multimodal generative AI applications that combine text, image, and audio with RAG architectures.",
    icon: Layers,
    certificateUrl: "/Multimodal_GenAI_RAG_Apps.pdf",
    verifyUrl: null
  },
  {
    title: "Post-Training LLMs: Fine-Tuning & RLHF",
    issuer: "DeepLearning.AI",
    period: "2025",
    description: "Advanced techniques for post-training large language models, including supervised fine-tuning and reinforcement learning from human feedback.",
    icon: Cpu,
    certificateUrl: "/generative-ai-advanced-fine-tuning-for-llms.png",
    verifyUrl: null
  },

  // ═══════ Government & Industry AI Programs ═══════
  {
    title: "IBM Data Science Professional Certificate",
    issuer: "DEPI / Ministry of Communications & IT",
    period: "Oct 2024 - Jun 2025",
    description: "Government-sponsored data scientist track through the Digital Egypt Pioneers Initiative (DEPI), covering data analysis, machine learning, and data engineering through hands-on projects and real-world case studies.",
    icon: TrendingUp,
    certificateUrl: "/cert-ibm-data-science-professional.png",
    verifyUrl: null
  },
  {
    title: "Machine Learning for Data Analysis",
    issuer: "National Telecommunication Institute (NTI)",
    period: "15 Oct 2025 - 27 Dec 2025",
    description: "Digital Egypt Youth Program course at the National Telecommunication Institute: 90 technical hours and 30 freelancing hours (coaching with gigs), completed with a score of 97%.",
    icon: Cpu,
    certificateUrl: "/NTI-Machine-Learning-for-Data-Analysis.pdf",
    verifyUrl: null
  },
  {
    title: "Orange AI Level 1 Certification",
    issuer: "Orange Digital Center",
    period: "Nov 2024",
    description: "AI fundamentals certification (24 hours) covering core machine learning concepts, model building, and practical AI applications from Orange's flagship digital skills program, completed with a 96% score.",
    icon: Sparkles,
    certificateUrl: "/cert-orange-ai-level-1.png",
    verifyUrl: null
  },
  {
    title: "AI & Machine Learning Bootcamp",
    issuer: "Sprints × Microsoft Summer Camp",
    period: "2025",
    description: "40-hour intensive bootcamp in partnership with Microsoft covering artificial intelligence and machine learning fundamentals, model building, and applied AI development.",
    icon: Brain,
    certificateUrl: "/cert-ai-ml-bootcamp-sprints-microsoft.png",
    verifyUrl: null
  }
]
