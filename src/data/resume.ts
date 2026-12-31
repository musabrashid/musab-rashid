import type { LogoName } from "@/components/Logo";

export const profile = {
  name: "Musab Rashid",
  title: "Senior Product Analyst",
  location: "Chicago, IL",
  email: "musabrashid@gmail.com",
  phone: "(713) 724-6329",
  linkedin: "https://www.linkedin.com/in/musabrashid/",
};

export type Role = {
  title: string;
  start: string;
  end: string;
  bullets: string[];
};

export type Experience = {
  company: string;
  logo: LogoName;
  href: string;
  location: string;
  roles: Role[];
};

export const experience: Experience[] = [
  {
    company: "United Airlines",
    logo: "united",
    href: "https://www.united.com",
    location: "Chicago, IL",
    roles: [
      {
        title: "Senior Product Analyst - Digital Insights",
        start: "Mar 2025",
        end: "Present",
        bullets: [
          "Own United’s mobile app metrics for usage, retention, check-in conversion and revenue per customer. Advise the CCO, COO and VP of Digital Technology, helping increase personalization funding **from $800K to $1M**.",
          "Built Claude Code agents that turn business questions into Redshift SQL and automate executive reporting. Documented 30+ tables and trained 100 colleagues across four teams, **cutting analysis time by 50%**.",
          "Optimized SQL across petabyte-scale BigQuery and Redshift datasets using CTEs, window functions and join tuning. Cut **query runtime by 87%** and **dashboard refresh time by 92%**.",
          "Reconciled app telemetry with reservation and payment records to identify duplicate events and explain KPI discrepancies, **reducing rework by 20%**.",
          "Scheduled weekly and monthly reports in Databricks, maintained Python and Spark pipelines with GitHub CI/CD checks and mentored analysts through SQL and Python code reviews.",
          "Used bag payment and abandonment data to trace a check-in defect, estimated a **$3M annual recovery opportunity** and worked with Engineering to fix it.",
          "Built and validated a United Club and TSA wait time model with **92% accuracy**. Launched it with Engineering in an app serving **15M monthly users**, helping raise **touchpoint NPS by 15 points**.",
        ],
      },
      {
        title: "Analyst - Operations Analytics",
        start: "Jun 2024",
        end: "Mar 2025",
        bullets: [
          "Built the Agent on Demand analytics pipeline from scratch, centralizing customer and agent data in Redshift. Self-service Tableau dashboards replaced manual Excel reports and **saved hundreds of hours monthly**.",
          "**Reduced pipeline latency by 25%** with real-time ingestion and automated alerts for missing data, duplicates and anomalies.",
          "Modeled KPIs in SQL and dbt for Tableau and Palantir Foundry, cutting **manual reporting effort by 40%**.",
          "Built station scorecards that forecast peak demand and guide staffing, raising **agent utilization by 28%**.",
        ],
      },
      {
        title: "Associate Analyst - Operations Analytics",
        start: "Jun 2023",
        end: "Jun 2024",
        bullets: [
          "Built Tableau dashboards for airport leaders and designed experiments across 10+ airport environments. The resulting operational changes improved **on-time departures by 3%**.",
        ],
      },
    ],
  },
  {
    company: "fabric",
    logo: "fabric",
    href: "https://fabric.inc",
    location: "Seattle, WA",
    roles: [
      {
        title: "Product Manager - Customer Analytics",
        start: "Aug 2021",
        end: "Dec 2022",
        bullets: [
          "Led development of a self-service B2B analytics product and co-designed Tableau dashboards for adoption and account health, helping reduce **churn from 17% to 8%**.",
          "Partnered with go-to-market, sales and customer success teams to manage B2B accounts in Salesforce and improve account metrics.",
        ],
      },
      {
        title: "Product Manager Intern - Order Management System",
        start: "May 2021",
        end: "Aug 2021",
        bullets: [
          "Supported API integrations for the Order Management System and standardized its feature roadmap.",
        ],
      },
    ],
  },
  {
    company: "Texas A&M University College of Engineering",
    logo: "texasAM",
    href: "https://engineering.tamu.edu",
    location: "College Station, TX",
    roles: [
      {
        title: "Research Analyst",
        start: "Feb 2021",
        end: "Jun 2021",
        bullets: [
          "Measured KPIs on Autonomous Vehicle safety perception using Twitter data and R, translating findings into structured analytical reports and policy briefs for faculty leadership",
        ],
      },
    ],
  },
];

export type Project = {
  name: string;
  org: string;
  logo: LogoName;
  href: string;
  bullets: string[];
};

export const projects: Project[] = [
  {
    name: "Material Handling and Delivery Optimization",
    org: "SpaceX",
    logo: "spacex",
    href: "https://www.spacex.com",
    bullets: [
      "Optimized site material handling by applying engineering principles and mathematics to a Python-based algorithm.",
      "Analyzed supply chain data to boost **driver throughput by 23%** and ensure cost-effective, timely part delivery.",
    ],
  },
  {
    name: "Aggie Gym",
    org: "Texas A&M University",
    logo: "texasAM",
    href: "https://www.tamu.edu",
    bullets: [
      "Built a Microsoft Azure data pipeline using Python and SQL to analyze gym attendance and visitor time trends.",
      "Created Power BI dashboards that **reduced overcrowding by 15%** and improved operational efficiency.",
    ],
  },
];

export const education: {
  school: string;
  logo: LogoName;
  href: string;
  location: string;
  degree: string;
  end: string;
  certifications: string[];
  coursework: string[];
} = {
  school: "Texas A&M University",
  logo: "texasAM",
  href: "https://www.tamu.edu",
  location: "College Station, TX",
  degree: "B.S. in Industrial & Systems Engineering",
  end: "May 2023",
  certifications: [
    "Certification in Data Engineering and Data Center Operations",
  ],
  coursework: [
    "Uncertainty Modeling",
    "Risk Analysis",
    "Systems Thinking",
    "Data Structures",
    "Quantitative Models",
  ],
};
