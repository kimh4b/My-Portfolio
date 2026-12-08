import { Project } from '../core/models/project.model';

export const PROJECTS_DATA: Project[] = [
  {
    slug: 'weorder',
    title: 'weOrder',
    tagline: 'Web-Based Social Seller Automated Order Management System',
    shortDescription:
      'A web application designed to help social sellers manage products and customer orders.',
    overview:
      'weOrder is a web-based order management system designed specifically for social sellers who receive orders through messaging platforms and social media channels. The goal is to centralize product catalogs, streamline customer order intake, and replace manual spreadsheet tracking with an organized web workflow.',
    category: 'Web Application',
    status: 'In Development',
    featured: true,
    timeframe: 'Ongoing Project',
    technologies: ['Angular', 'TypeScript', 'Supabase'],
    mockupType: 'dashboard',
    problemStatement:
      'Many social sellers manage customer messages, product availability, and order statuses manually across chat apps and notebooks. As order volume grows, tracking stock, confirming orders, and avoiding duplicate or missed deliveries becomes error-prone and time-consuming.',
    objectives: [
      'Provide a centralized dashboard where social sellers can organize products and incoming orders.',
      'Reduce manual order-entry errors through structured order forms and clear status tracking.',
      'Build a responsive Angular frontend backed by TypeScript models and Supabase data services.',
    ],
    features: [
      'Product catalog management with structured item details and pricing',
      'Customer order tracking across clear fulfillment stages',
      'Clean, responsive Angular interface built with reusable standalone components',
      'Supabase integration for authentication and persistent database storage',
    ],
    challengesAndSolutions: [
      {
        challenge:
          'Structuring order and product relationships cleanly so status updates stay consistent across views.',
        solution:
          'Designed strongly typed TypeScript interfaces for products, orders, and line items, keeping state transitions predictable.',
      },
      {
        challenge:
          'Designing an intuitive workflow for sellers who are used to fast chat-based order handling.',
        solution:
          'Focused on low-friction forms, scannable status badges, and mobile-friendly layouts for quick updates on any device.',
      },
    ],
    screenshots: [
      {
        title: 'Order Management Overview (Placeholder)',
        caption: 'Replace with a screenshot of the weOrder dashboard and order status table.',
        mockupType: 'dashboard',
      },
      {
        title: 'Product Catalog & Order Entry (Placeholder)',
        caption: 'Replace with a screenshot showing product management and order creation.',
        mockupType: 'components',
      },
    ],
    // Add your real repository URL here when ready, e.g. 'https://github.com/username/weorder'
    githubUrl: undefined,
    githubPlaceholderNote:
      'Repository URL placeholder — add the real GitHub repository URL in src/app/data/projects.ts when ready to share publicly.',
  },
  {
    slug: 'mini-pos-system',
    title: 'Mini POS System',
    tagline: 'Console-Based Point of Sale Application in TypeScript',
    shortDescription:
      'A console-based Point of Sale application built to practice object-oriented programming and business logic.',
    overview:
      'Mini POS System is a console-based Point of Sale application created to strengthen core software engineering fundamentals. It focuses on applying object-oriented programming (OOP) principles, clean class design, and accurate transaction calculations in TypeScript.',
    category: 'TypeScript & OOP',
    status: 'Learning Project',
    featured: true,
    timeframe: 'OOP Practice Project',
    technologies: ['TypeScript', 'OOP'],
    mockupType: 'console',
    problemStatement:
      'Learning syntax alone is not enough to build maintainable business software. Practicing how real-world entities—such as products, carts, items, and receipts—interact requires applying encapsulation, separation of concerns, and defensive validation.',
    objectives: [
      'Model Point of Sale entities cleanly using object-oriented programming in TypeScript.',
      'Implement reliable business logic for item selection, quantities, subtotals, and checkout summaries.',
      'Validate user inputs and edge cases directly in a structured console workflow.',
    ],
    features: [
      'Object-oriented architecture separating product models, cart items, and POS operations',
      'Item listing, selection, quantity updates, and receipt calculation logic',
      'Type-safe TypeScript implementation preventing invalid price or quantity states',
      'Clear terminal output formatted for readability during checkout flow',
    ],
    challengesAndSolutions: [
      {
        challenge: 'Keeping business logic decoupled from console input/output prompts.',
        solution:
          'Isolated domain classes and calculation methods from CLI prompt handlers so core POS logic remains clean and testable.',
      },
      {
        challenge:
          'Handling invalid quantities, missing product IDs, and edge cases in terminal input.',
        solution:
          'Added explicit validation checks and clear feedback prompts before mutating cart state.',
      },
    ],
    screenshots: [
      {
        title: 'Terminal Checkout Flow (Placeholder)',
        caption: 'Replace with a terminal screenshot or architecture diagram for Mini POS System.',
        mockupType: 'console',
      },
    ],
    githubUrl: undefined,
    githubPlaceholderNote:
      'Repository URL placeholder — add the real GitHub repository URL in src/app/data/projects.ts when available.',
  },
  {
    slug: 'angular-projects',
    title: 'Angular Projects',
    tagline: 'Collection of Angular Component Architecture & TypeScript Practice Apps',
    shortDescription:
      'A collection of Angular learning projects demonstrating component architecture, data binding, reusable components, and TypeScript.',
    overview:
      'This collection brings together focused Angular practice applications built while mastering modern frontend architecture. Each exercise explores core Angular patterns including component composition, property and event binding, reusable UI elements, Tailwind CSS styling, and clean TypeScript code.',
    category: 'Frontend Architecture',
    status: 'Learning Project',
    featured: true,
    timeframe: 'Ongoing Learning',
    technologies: ['Angular', 'TypeScript', 'Tailwind CSS'],
    mockupType: 'components',
    problemStatement:
      'Transitioning from static HTML/CSS pages to scalable single-page applications requires hands-on practice with component communication, reactive state updates, and consistent styling across views.',
    objectives: [
      'Practice breaking interfaces into small, reusable standalone Angular components.',
      'Master Angular data binding, directives, modern control flow, and component inputs/outputs.',
      'Pair Angular architecture with Tailwind CSS for clean, responsive dark and light UI layouts.',
    ],
    features: [
      'Reusable UI components with well-typed inputs and outputs',
      'Interactive state updates using Angular reactivity and TypeScript models',
      'Responsive layouts styled with Tailwind CSS utility classes',
      'Organized folder structure following Angular best practices',
    ],
    challengesAndSolutions: [
      {
        challenge: 'Avoiding tightly coupled components and duplicated UI markup across exercises.',
        solution:
          'Extracted shared presentational components and centralized data interfaces so views remain modular and easy to maintain.',
      },
      {
        challenge: 'Maintaining visual consistency across multiple small practice builds.',
        solution:
          'Adopted consistent spacing, typography, and Tailwind CSS design tokens across components.',
      },
    ],
    screenshots: [
      {
        title: 'Component Showcase (Placeholder)',
        caption: 'Replace with screenshots from your Angular learning projects.',
        mockupType: 'components',
      },
    ],
    githubUrl: undefined,
    githubPlaceholderNote:
      'Repository URL placeholder — add the real GitHub repository URL in src/app/data/projects.ts when available.',
  },
];
