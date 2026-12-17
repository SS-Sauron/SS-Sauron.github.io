/* Shared public catalog data used by the home page and Projects page. */
(function (root) {
  const catalog = {
    categories: [
      {
        id: "spreadsheets-tools-guides",
        name: "Spreadsheets, Tools & Guides",
        icon: "table_chart",
        description: "Calculators, troubleshooting notes, everyday guides, and practical references."
      },
      {
        id: "hardware-tinkering-mods",
        name: "Hardware, Tinkering & Mods",
        icon: "memory",
        description: "Electronics builds, hardware repairs, and repurposed devices."
      },
      {
        id: "code-firmware-os-mods",
        name: "Code, Firmware & OS Mods",
        icon: "terminal",
        description: "Repositories, interface components, firmware, and self-hosted systems."
      },
      {
        id: "sketchbook-visual-notes",
        name: "Sketchbook & Visual Notes",
        icon: "draw",
        description: "Hand-drawn bilingual reference charts, personal artwork, and visual archives."
      },
      {
        id: "archives-curated-lists",
        name: "Archives & Curated Lists",
        icon: "inventory_2",
        description: "Personal photo memories and curated gaming lists."
      }
    ],
    projects: [
      {
        id: "roi-sheet",
        title: "ROI Sheet",
        category: "spreadsheets-tools-guides",
        section: "Financial Tools",
        kind: "Spreadsheet calculator",
        description: "A multi-calculator workbook for estimating stock buy/sell profit and percentage gain, dividends, net asset value, target sale price, and investment-fund scenarios. It opens with blank transactions and zero-default editable yield and fee assumptions.",
        tags: ["ROI", "Cost planning", "Profitability"],
        icon: "monitoring",
        featured: true,
        image: "assets/projects/roi-sheet/images/roi-calculators-cover.webp",
        cardImage: "assets/projects/roi-sheet/images/roi-calculators-cover-card.webp",
        imageAlt: "Illustrated return-on-investment calculator graphic with investment, sales, and return symbols.",
        caseStudy: {
          purpose: "Estimate stock transactions and compare several investment-related scenarios in one workbook.",
          approach: "Separate calculators cover stock profit and percentage gain, dividends, net asset value, target sale price, and investment-fund tracking.",
          disciplines: ["Spreadsheet modeling", "Investment tracking"],
          outcome: "The public workbook has blank transactions and starts editable annual-yield and fee assumptions at 0%."
        },
        resources: [
          {
            label: "Download blank ROI & calculator workbook (XLSX)",
            url: "assets/projects/roi-sheet/files/ROI_Sheet_Calculators_Public.xlsx",
            download: true
          }
        ]
      },
      {
        id: "amazon-sheet",
        title: "Amazon Sheet",
        category: "spreadsheets-tools-guides",
        section: "Financial Tools",
        kind: "E-commerce calculator",
        description: "A pricing and unit-economics workbook for product sourcing and reselling, including Amazon FBA and FBM fees and profitability scenarios.",
        tags: ["Amazon FBA / FBM", "Pricing", "Unit economics"],
        icon: "calculate",
        image: "assets/projects/amazon-sheet/images/amazon-sheet-cover.webp",
        cardImage: "assets/projects/amazon-sheet/images/amazon-sheet-cover-card.webp",
        imageAlt: "Graphic titled Amazon Product Listing showing a spreadsheet on a desktop computer.",
        resources: [
          {
            label: "Download blank workbook (XLSX)",
            url: "assets/projects/amazon-sheet/files/Amazon_FBA_Calculator_Public.xlsx",
            download: true
          },
          {
            label: "Open Amazon Seller tools folder on Google Drive",
            url: "https://drive.google.com/drive/folders/1_YLZKZ60j6GnFoGYcgviUGPW3b1taEty"
          }
        ]
      },
      {
        id: "personal-loan-calculator",
        title: "Personal Loan Calculator",
        category: "spreadsheets-tools-guides",
        section: "Financial Tools",
        kind: "Amortization workbook",
        description: "An amortization workbook for estimating scheduled payments, tracking principal and interest, and comparing the effect of additional payments.",
        tags: ["Amortization", "Payment scenarios", "Excel"],
        icon: "payments",
        image: "assets/projects/personal-loan-calculator/images/loan-calculator.webp",
        cardImage: "assets/projects/personal-loan-calculator/images/loan-calculator-card.webp",
        imageAlt: "Illustration of a calculator and banknotes, representing loan calculations.",
        resources: [
          {
            label: "Download blank workbook (XLSX)",
            url: "assets/projects/personal-loan-calculator/files/Personal_Loan_Calculator_Public.xlsx",
            download: true
          }
        ]
      },
      {
        id: "credit-card-reference-guide",
        title: "Credit Card Reference Guide",
        category: "spreadsheets-tools-guides",
        section: "Financial References",
        kind: "Personal reference guide",
        description: "A plain-language guide to billing cycles, statement balances, fees, and installment plans, paired with a visual billing-cycle diagram, an interactive billing and installment timeline planner, and worked EGP examples.",
        tags: ["Credit cards", "Billing cycle planner", "Financial literacy"],
        icon: "credit_card",
        image: "assets/projects/credit-card-reference-guide/images/credit-card-reference.webp",
        cardImage: "assets/projects/credit-card-reference-guide/images/credit-card-reference-card.webp",
        imageAlt: "Generic credit-card illustration with placeholder account details.",
        resources: [
          {
            label: "Open interactive billing & installment planner (HTML)",
            url: "assets/projects/credit-card-reference-guide/files/credit-card-billing-installment-planner.html"
          },
          {
            label: "View billing cycle timeline infographic",
            url: "assets/projects/credit-card-reference-guide/images/credit-card-billing-cycle.webp"
          },
          {
            label: "Download reviewed public guide (DOCX)",
            url: "assets/projects/credit-card-reference-guide/files/Credit_Card_Reference_Guide_Public.docx",
            download: true
          }
        ]
      },
      {
        id: "printer-troubleshooting-guide",
        title: "Printer Troubleshooting Guide",
        category: "spreadsheets-tools-guides",
        section: "Common Problems & Troubleshooting",
        kind: "Technical guide",
        description: "Step-by-step diagnostic and resolution notes for common printer hardware, driver, USB, Wi-Fi, Ethernet, and sharing issues.",
        tags: ["Printer setup", "Connectivity", "Troubleshooting"],
        icon: "print",
        image: "assets/projects/printer-troubleshooting-guide/images/printer-guide.webp",
        cardImage: "assets/projects/printer-troubleshooting-guide/images/printer-guide-card.webp",
        imageAlt: "Illustration of a desktop printer with repair tools.",
        resources: [
          {
            label: "Download printer troubleshooting guide (DOCX)",
            url: "assets/projects/printer-troubleshooting-guide/files/Printer_Troubleshooting_Guide.docx",
            download: true
          }
        ]
      },
      {
        id: "personal-info-template",
        title: "Personal Info Template",
        category: "spreadsheets-tools-guides",
        section: "Office Guides & Templates",
        kind: "Blank document template",
        description: "A reusable blank form for organizing profile details, preferences, appearance notes, and personality traits.",
        tags: ["Word template", "Personal organization", "Profile notes"],
        icon: "person",
        image: "assets/projects/personal-info-template/images/personal-info-template.webp",
        cardImage: "assets/projects/personal-info-template/images/personal-info-template-card.webp",
        imageAlt: "Illustration about protecting sensitive personal information.",
        resources: [
          {
            label: "Download blank personal info template (DOCX)",
            url: "assets/projects/personal-info-template/files/Personal_Info_Template_Public.docx",
            download: true
          }
        ]
      },
      {
        id: "humint-docs",
        title: "HUMINT Docs & Research Templates",
        category: "spreadsheets-tools-guides",
        section: "Office Guides & Templates",
        kind: "Template collection",
        description: "A Google Drive collection of reusable blank research, profile, and structured documentation templates—including non-sensitive blank Personal Info forms—for consistent note-taking and reference workflows.",
        tags: ["Research templates", "Structured notes", "Google Drive"],
        icon: "folder_shared",
        image: "assets/projects/humint-docs/images/humint-docs.webp",
        cardImage: "assets/projects/humint-docs/images/humint-docs-card.webp",
        imageAlt: "Illustration showing open-source social, search, and public-record sources flowing through filtering into a lens labeled Ground Truth and HUMINT.",
        resources: [
          {
            label: "Open HUMINT Docs template folder on Google Drive",
            url: "https://drive.google.com/drive/folders/16RJoGQJc7WH3UMidjkblt-9s1Fgj1AiK"
          }
        ]
      },
      {
        id: "homemade-milk-guide",
        title: "Creamy Homemade Milk Guide",
        category: "spreadsheets-tools-guides",
        section: "Everyday Guides",
        kind: "Interactive recipe",
        description: "A step-by-step milk-powder recipe with adjustable servings, ingredient quantities, preparation notes, and a rest timer.",
        tags: ["Recipe", "Serving calculator", "Kitchen guide"],
        icon: "local_cafe",
        image: "assets/projects/homemade-milk-guide/images/milk-cow.webp",
        cardImage: "assets/projects/homemade-milk-guide/images/homemade-milk-guide-card.webp",
        imageAlt: "Several cows standing together in a grassy field.",
        resources: [
          {
            label: "Open the interactive recipe",
            url: "homemade-milk-guide.html"
          }
        ]
      },
      {
        id: "insurance-basics-101",
        title: "Auto Insurance Basics 101",
        category: "spreadsheets-tools-guides",
        section: "Everyday Guides",
        kind: "Training reference",
        description: "U.S.-focused training notes on auto policy structure, common coverage terms, cancellation, and discount examples. Laws and policy terms vary, so check current state guidance and the policy contract.",
        tags: ["Insurance", "Training notes", "United States"],
        icon: "policy",
        image: "assets/projects/insurance-basics-101/images/auto-insurance.webp",
        cardImage: "assets/projects/insurance-basics-101/images/insurance-basics-101-card.webp",
        imageAlt: "Illustration titled Auto Insurance Basics, showing a car, a shield, and two people.",
        resources: [
          {
            label: "Download reviewed training notes (DOCX)",
            url: "assets/projects/insurance-basics-101/files/Insurance_Basics_101_Auto_Public.docx",
            download: true
          }
        ]
      },
      {
        id: "network-utilities-notes",
        title: "Network Utilities & Notes",
        category: "spreadsheets-tools-guides",
        section: "Network & Trackers",
        kind: "Technical references",
        description: "A collection of practical setup notes and configuration references: wireless analysis, adapter and signal guides, authorized security lab planning, Hashcat safety, and Wireshark deauthentication detection.",
        tags: ["Wireless analysis", "Linux tools", "Security references"],
        icon: "wifi_tethering",
        featured: true,
        image: "assets/projects/network-utilities-notes/images/network-utilities.webp",
        cardImage: "assets/projects/network-utilities-notes/images/network-utilities-card.webp",
        imageAlt: "Networking hardware and an Ethernet connector with a blank label.",
        caseStudy: {
          purpose: "Collect references for wireless signal measurement, adapter setup, network analysis, and defensive monitoring.",
          approach: "The public materials cover wireless signal and adapter checks, network observation in an authorized lab, Wireshark-based detection, and Hashcat safety.",
          disciplines: ["Linux wireless utilities", "Wireshark packet analysis", "Authorized lab documentation"],
          outcome: "Sanitized public guides and an HTML overview document the collection for network work the reader owns or is authorized to assess."
        },
        resources: [
          {
            label: "Download wireless signal testing guide (DOCX)",
            url: "assets/projects/network-utilities-notes/files/Wireless_Signal_Testing_Guide.docx",
            download: true
          },
          {
            label: "View network analysis project overview",
            url: "assets/projects/network-utilities-notes/files/Network_Analysis_Project_Overview.html"
          },
          {
            label: "Download wireless network analysis guide (DOCX)",
            url: "assets/projects/network-utilities-notes/files/Wireless_Network_Analysis_Guide_Public.docx",
            download: true
          },
          {
            label: "Download ALFA AWUS036AC companion guide (DOCX)",
            url: "assets/projects/network-utilities-notes/files/ALFA_AWUS036AC_Companion_Guide_Public.docx",
            download: true
          },
          {
            label: "Download Wi-Fi research tools guide (DOCX)",
            url: "assets/projects/network-utilities-notes/files/WiFi_Research_Tools_Guide_Public.docx",
            download: true
          },
          {
            label: "Download Hashcat safety guide (DOCX)",
            url: "assets/projects/network-utilities-notes/files/Hashcat_Practical_Usage_Safety_Guide_Public.docx",
            download: true
          },
          {
            label: "Download Hashcat coverage notes (DOCX)",
            url: "assets/projects/network-utilities-notes/files/Hashcat_Guide_Coverage_Gaps_Public.docx",
            download: true
          },
          {
            label: "Download Wireshark deauthentication detection guide (DOCX)",
            url: "assets/projects/network-utilities-notes/files/Wireshark_Deauthentication_Detection_Guide_Public.docx",
            download: true
          }
        ]
      },
      {
        id: "wake-on-wan-guide",
        title: "Wake-on-WAN Guide",
        category: "spreadsheets-tools-guides",
        section: "Network & Trackers",
        kind: "Home networking guide",
        description: "A guide to waking a computer remotely, comparing router-based, relay, and hybrid approaches alongside their setup trade-offs.",
        tags: ["Wake-on-LAN", "Home networking", "ESP32 relay"],
        icon: "router",
        image: "assets/projects/wake-on-wan-guide/images/esp32-board.webp",
        cardImage: "assets/projects/wake-on-wan-guide/images/wake-on-wan-guide-card.webp",
        imageAlt: "ESP32 development board connected to jumper wires and a breadboard.",
        resources: [
          {
            label: "Download Wake-on-WAN guide (DOCX)",
            url: "assets/projects/wake-on-wan-guide/files/Wake_on_WAN_Guide.docx",
            download: true
          }
        ]
      },
      {
        id: "supplier-communication-toolkit",
        title: "Supplier Communication Toolkit",
        category: "spreadsheets-tools-guides",
        section: "Operations & Workflow Guides",
        kind: "Communication toolkit",
        description: "Reusable message templates and decision notes for supplier inquiries, sampling, pricing discussions, and order confirmation.",
        tags: ["Supplier communication", "Sourcing", "Templates"],
        icon: "inventory_2",
        image: "assets/projects/supplier-communication-toolkit/images/supplier-communication.webp",
        cardImage: "assets/projects/supplier-communication-toolkit/images/supplier-communication-card.webp",
        imageAlt: "Illustration of a supplier and customer shaking hands, surrounded by words about trust and quality.",
        resources: [
          {
            label: "Download supplier communication toolkit (DOCX)",
            url: "assets/projects/supplier-communication-toolkit/files/Supplier_Communication_Toolkit.docx",
            download: true
          }
        ]
      },
      {
        id: "logistics-reference-guides",
        title: "Logistics Reference Guides",
        category: "spreadsheets-tools-guides",
        section: "Operations & Workflow Guides",
        kind: "Reference guides",
        description: "Quick references for shipping terminology, email abbreviations, industry organizations, and Egypt-specific logistics authorities.",
        tags: ["Shipping", "Reference", "English & Arabic"],
        icon: "local_shipping",
        image: "assets/projects/logistics-reference-guides/images/logistics-reference-guides.webp",
        cardImage: "assets/projects/logistics-reference-guides/images/logistics-reference-guides-card.webp",
        imageAlt: "Road freight trucks and an aircraft representing logistics.",
        resources: [
          {
            label: "Download logistics email abbreviations guide (DOCX)",
            url: "assets/projects/logistics-reference-guides/files/Logistics_Email_Abbreviations.docx",
            download: true
          },
          {
            label: "Download logistics organizations reference (DOCX)",
            url: "assets/projects/logistics-reference-guides/files/Logistics_Organizations_Reference.docx",
            download: true
          }
        ]
      },
      {
        id: "ethical-hacking-lab-plan",
        title: "Ethical Hacking Lab Plan",
        category: "spreadsheets-tools-guides",
        section: "Network & Trackers",
        kind: "Learning plan",
        description: "A phased home-lab study plan covering networking foundations, Linux, wireless analysis, web security, and defensive detection, with an emphasis on authorized learning.",
        tags: ["Home lab", "Network security", "Learning plan"],
        icon: "radar",
        image: "assets/projects/ethical-hacking-lab-plan/images/ethical-hacking-lab-plan.webp",
        cardImage: "assets/projects/ethical-hacking-lab-plan/images/ethical-hacking-lab-plan-card.webp",
        imageAlt: "Illustration of a person reviewing cybersecurity practices on a laptop.",
        resources: [
          {
            label: "View public lab plan overview",
            url: "assets/projects/ethical-hacking-lab-plan/files/Ethical_Hacking_Lab_Plan_Overview.html"
          },
          {
            label: "View sanitized full lab plan (HTML)",
            url: "assets/projects/ethical-hacking-lab-plan/files/Ethical_Hacking_Lab_Plan_Public.html"
          }
        ]
      },
      {
        id: "phone-jiggler",
        title: "Phone Jiggler",
        category: "hardware-tinkering-mods",
        section: "Hardware Builds & Salvage",
        kind: "DIY mechanism",
        description: "A homemade cardboard-and-motor mechanism designed to keep a phone's touch surface active through repeated movement.",
        tags: ["DIY build", "Phone accessory", "Prototype"],
        icon: "smartphone",
        image: "assets/projects/phone-jiggler/images/phone-jiggler.webp",
        cardImage: "assets/projects/phone-jiggler/images/phone-jiggler-card.webp",
        imageAlt: "Handmade cardboard phone-jiggler mechanism assembled from repurposed packaging."
      },
      {
        id: "personal-pc-build",
        title: "Personal PC Build",
        category: "hardware-tinkering-mods",
        section: "Hardware Builds & Salvage",
        kind: "Custom workstation",
        description: "A custom desktop workstation build documenting component selection, assembly, and hardware configuration.",
        tags: ["PC hardware", "Assembly", "Workstation"],
        icon: "computer",
        featured: true,
        image: "assets/projects/personal-pc-build/images/bios-update.webp",
        cardImage: "assets/projects/personal-pc-build/images/personal-pc-build-card.webp",
        imageAlt: "Custom RGB desktop PC beside a monitor showing a BIOS update in progress.",
        resources: [
          {
            label: "View annotated PC component map",
            url: "assets/projects/personal-pc-build/images/component-map.webp"
          }
        ]
      },
      {
        id: "old-laptop-as-server",
        title: "Old Laptop as a Server",
        category: "hardware-tinkering-mods",
        section: "Repurposing & Repair",
        kind: "Hardware repurposing",
        description: "A retired laptop repurposed as a Linux home server, documented with a status-screen photo sanitized for privacy.",
        tags: ["Laptop", "Reuse", "Home server"],
        icon: "laptop",
        image: "assets/projects/old-laptop-as-server/images/old-laptop-server-sanitized.webp",
        cardImage: "assets/projects/old-laptop-as-server/images/old-laptop-server-sanitized-card.webp",
        imageAlt: "Retired laptop used as a Linux home server, with its terminal display blurred to hide network details."
      },
      {
        id: "laptop-cleaning",
        title: "Laptop Cleaning",
        category: "hardware-tinkering-mods",
        section: "Repurposing & Repair",
        kind: "Maintenance photo record",
        description: "Photo documentation of a laptop opened for internal cleaning and inspection.",
        tags: ["Laptop maintenance", "Disassembly", "Cleaning"],
        icon: "laptop_chromebook",
        presentation: "record",
        image: "assets/projects/laptop-cleaning/images/laptop-cleaning.webp",
        cardImage: "assets/projects/laptop-cleaning/images/laptop-cleaning-card.webp",
        imageAlt: "Laptop opened on a work surface to show its internal components during cleaning and inspection."
      },
      {
        id: "led-bulb-teardown",
        title: "LED Bulb Teardown",
        category: "hardware-tinkering-mods",
        section: "Repurposing & Repair",
        kind: "Repair attempt",
        description: "A small hardware repair attempt documenting an LED bulb opened for inspection of its LED array and internal driver board.",
        tags: ["LED lighting", "Teardown", "Hardware repair"],
        icon: "lightbulb",
        presentation: "attempt",
        image: "assets/projects/led-bulb-teardown/images/led-bulb-teardown.webp",
        cardImage: "assets/projects/led-bulb-teardown/images/led-bulb-teardown-card.webp",
        imageAlt: "An intact LED bulb beside its opened housing and exposed LED array."
      },
      {
        id: "soundcore-r50i-pcb-inspection",
        title: "Soundcore R50i PCB Inspection",
        category: "hardware-tinkering-mods",
        section: "Repurposing & Repair",
        kind: "Electronics inspection",
        description: "A close-up inspection record of the Soundcore R50i charging-case circuit board and USB connector; no repair outcome is claimed.",
        tags: ["PCB", "Electronics", "Inspection"],
        icon: "memory",
        presentation: "record",
        image: "assets/projects/soundcore-r50i-pcb-inspection/images/board-detail.webp",
        cardImage: "assets/projects/soundcore-r50i-pcb-inspection/images/soundcore-r50i-pcb-inspection-card.webp",
        imageAlt: "Close-up of the charging-case circuit board and USB connector, with its identifying label cropped out."
      },
      {
        id: "rfid-reader-tag-experiment",
        title: "RFID Reader/Tag Experiment",
        category: "hardware-tinkering-mods",
        section: "Hardware Builds & Salvage",
        kind: "Reader/tag experiment",
        description: "A photo-documented RFID reader/tag experiment showing an RC522 module, cards or tags, and connected components.",
        tags: ["RFID", "RC522", "Electronics experiment"],
        icon: "sensors",
        image: "assets/projects/rfid-reader-tag-experiment/images/rfid-reader-tag-experiment.webp",
        cardImage: "assets/projects/rfid-reader-tag-experiment/images/rfid-reader-tag-experiment-card.webp",
        imageAlt: "RC522 RFID reader module, cards or tags, and connected components arranged on a desk.",
        resources: [
          {
            label: "View another RFID reader and tag photo",
            url: "assets/projects/rfid-reader-tag-experiment/images/rfid-reader-tag-details.webp"
          }
        ]
      },
      {
        id: "github-repositories",
        title: "GitHub Repositories",
        category: "code-firmware-os-mods",
        section: "Software & UI Components",
        kind: "Code collection",
        description: "A curated entry point for personal repositories, open-source scripts, automation tools, and software experiments.",
        tags: ["GitHub", "Open source", "Automation"],
        icon: "code",
        image: "assets/projects/github-repositories/images/github-repositories.webp",
        cardImage: "assets/projects/github-repositories/images/github-repositories-card.webp",
        imageAlt: "Illustration of a GitHub code repository and developer tools.",
        url: "https://github.com/SS-Sauron",
        linkLabel: "View GitHub profile"
      },
      {
        id: "tracking-pixel",
        title: "Tracking Pixel",
        category: "code-firmware-os-mods",
        section: "Email & Spreadsheet Automation",
        kind: "Google Apps Script prototype",
        description: "An email analytics prototype that records image-fetch and link-click events in Google Sheets, with duplicate suppression and bot filtering.",
        tags: ["Google Apps Script", "Google Sheets", "Email analytics"],
        icon: "track_changes",
        presentation: "prototype",
        image: "assets/projects/tracking-pixel/images/tracking-pixel.webp",
        cardImage: "assets/projects/tracking-pixel/images/tracking-pixel-card.webp",
        imageAlt: "Simple illustration of an email tracking pixel and eye icon.",
        caseStudy: {
          purpose: "Explore how email image loads and link clicks could be summarized in a spreadsheet.",
          approach: "The prototype records image-fetch and link-click events and includes duplicate suppression and bot filtering.",
          disciplines: ["Google Apps Script", "Google Sheets", "Email analytics"],
          outcome: "A non-executable project overview is public; the original implementation is withheld pending credential and personal-data review.",
          lessonsLearned: "Email image loads and link inspections can come from email services or automated scanners, so engagement events may be unreliable and need clear privacy safeguards."
        },
        resources: [
          {
            label: "View sanitized project overview",
            url: "assets/projects/tracking-pixel/files/Tracking_Pixel_Overview.html"
          }
        ]
      },
      {
        id: "quote-distributor",
        title: "Quote Distributor",
        category: "code-firmware-os-mods",
        section: "Email & Spreadsheet Automation",
        kind: "Google Apps Script automation",
        description: "An event-driven Google Sheets synchronization workflow that routes six agent workbooks into a central monthly Distribution Log using FIFO pending-row matching, ScriptLock serialization, void reversal, and a missed-edit recovery queue.",
        tags: ["Google Apps Script", "Google Sheets", "Workflow automation"],
        icon: "sync_alt",
        image: "assets/projects/quote-distributor/images/quote-distributor.webp",
        cardImage: "assets/projects/quote-distributor/images/quote-distributor-card.webp",
        imageAlt: "Architecture diagram showing six agent sheets syncing via ScriptLock FIFO matching and a recovery queue to a central distribution log.",
        caseStudy: {
          purpose: "Automate manual lead and quote routing between individual agent monthly spreadsheets and a central Distribution Log.",
          approach: "Installable edit triggers acquire a ScriptLock, validate date/month alignment, skip referral rows via pattern matching, claim the first matching pending row FIFO, write hidden Column Q audit markers, and enqueue rapid edits for 1-minute recovery.",
          disciplines: ["Google Apps Script", "Google Sheets API", "Concurrency & recovery queues"],
          outcome: "Full 1,177-line automation published as a reviewed public edition with spreadsheet IDs and agent names replaced by configuration placeholders."
        },
        resources: [
          {
            label: "View Quote Distributor overview & full source",
            url: "assets/projects/quote-distributor/files/Quote_Distributor_Overview.html"
          },
          {
            label: "Download public Apps Script edition (GS)",
            url: "assets/projects/quote-distributor/files/Quote_Distributor_Public.gs",
            download: true
          }
        ]
      },
      {
        id: "work-launcher",
        title: "Work Launcher",
        category: "code-firmware-os-mods",
        section: "Automation & Workflow Scripts",
        kind: "Python & Selenium script",
        description: "A modular Python startup script that reads environment credentials from .env, opens configured Chrome or Edge sessions via Selenium WebDriver, executes XPath login sequences from a separate sites_config definition, and reports launch results.",
        tags: ["Python", "Selenium", "Workflow automation"],
        icon: "terminal",
        image: "assets/projects/work-launcher/images/work-launcher.webp",
        cardImage: "assets/projects/work-launcher/images/work-launcher-card.webp",
        imageAlt: "Code preview card showing the Work Launcher Python Selenium script loading environment credentials and launching configured sites.",
        resources: [
          {
            label: "View Work Launcher overview & Python source",
            url: "assets/projects/work-launcher/files/Work_Launcher_Overview.html"
          },
          {
            label: "Download advanceStartWorkV2.py (PY)",
            url: "assets/projects/work-launcher/files/advanceStartWorkV2.py",
            download: true
          }
        ]
      },
      {
        id: "custom-phone-os-flashing",
        title: "Custom Phone OS Flashing",
        category: "code-firmware-os-mods",
        section: "Systems & Custom Firmware",
        kind: "Mobile systems project",
        description: "A device-software project covering bootloader unlocking and custom Android ROM installation on legacy phones.",
        tags: ["Android", "Custom ROM", "Device setup"],
        icon: "smartphone",
        image: "assets/projects/custom-phone-os-flashing/images/custom-phone-os.webp",
        cardImage: "assets/projects/custom-phone-os-flashing/images/custom-phone-os-flashing-card.webp",
        imageAlt: "Smartphone displaying a system setup screen against a world map.",
        resources: [
          {
            label: "View handwritten OS flashing steps",
            url: "assets/projects/custom-phone-os-flashing/images/flashing-steps.webp"
          }
        ]
      },
      {
        id: "solar-system-milky-way-diagram",
        title: "Solar System & Milky Way Diagram",
        category: "sketchbook-visual-notes",
        section: "Illustrated Bilingual Reference Charts",
        kind: "English & Arabic chart",
        description: "A hand-drawn astronomy map of the Sun, planets, the Moon, Io, Europa, Ganymede, Callisto, Titan, and Rhea; the Asteroid and Kuiper belts; Ceres, Pluto, Makemake, and Eris; comets; and an annotated solar orbital velocity of 70,000 km/hr.",
        tags: ["Astronomy", "Bilingual reference", "Hand-drawn"],
        icon: "public",
        image: "assets/projects/solar-system-milky-way-diagram/images/solar-system-diagram-cover.webp",
        cardImage: "assets/projects/solar-system-milky-way-diagram/images/solar-system-milky-way-diagram-card.webp",
        imageAlt: "Photograph of a hand-drawn solar system and astronomy reference chart.",
        resources: [
          {
            label: "Open full-size chart scan",
            url: "assets/projects/solar-system-milky-way-diagram/images/solar-system-diagram-full.webp"
          }
        ]
      },
      {
        id: "electrical-plugs-sockets-guide",
        title: "International Electrical Plugs & Sockets Guide",
        category: "sketchbook-visual-notes",
        section: "Illustrated Bilingual Reference Charts",
        kind: "English & Arabic chart",
        description: "A technical comparison of plug types A, B, C, E, F, and G, regional usage, 100–120V and 220–240V ranges, grounding, fuse safety, and amperage warnings.",
        tags: ["Electrical safety", "Type A–G", "English & Arabic"],
        icon: "electrical_services",
        image: "assets/projects/electrical-plugs-sockets-guide/images/electrical-plugs-chart.webp",
        cardImage: "assets/projects/electrical-plugs-sockets-guide/images/electrical-plugs-sockets-guide-card.webp",
        imageAlt: "Photograph of a hand-drawn bilingual electrical plug and socket chart.",
        resources: [
          {
            label: "Open full-size chart scan",
            url: "assets/projects/electrical-plugs-sockets-guide/images/electrical-plugs-chart-full.webp"
          }
        ]
      },
      {
        id: "morse-code-pigpen-reference",
        title: "Morse Code & Pigpen Cipher Reference",
        category: "sketchbook-visual-notes",
        section: "Illustrated Bilingual Reference Charts",
        kind: "Cipher reference",
        description: "A hand-drawn lookup chart for Morse code letters, numbers, and punctuation alongside grid-based Pigpen cipher keys.",
        tags: ["Morse code", "Pigpen cipher", "Reference chart"],
        icon: "key",
        image: "assets/projects/morse-code-pigpen-reference/images/morse-pigpen-cover.webp",
        cardImage: "assets/projects/morse-code-pigpen-reference/images/morse-pigpen-cover-card.webp",
        imageAlt: "Photograph of handwritten Morse code and Pigpen cipher reference notes.",
        resources: [
          {
            label: "Open full-size reference scan",
            url: "assets/projects/morse-code-pigpen-reference/images/morse-pigpen-full.webp"
          }
        ]
      },
      {
        id: "drawings-collection",
        title: "Drawings Collection",
        category: "sketchbook-visual-notes",
        section: "Personal Artwork & Visual Studies",
        kind: "Drawing archive",
        description: "A collection of personal drawings and visual studies, with the full photo archive hosted on Google Drive.",
        tags: ["Drawing", "Visual archive", "Personal artwork"],
        icon: "draw",
        presentation: "archive",
        image: "assets/projects/drawings-collection/images/drawings-collection.webp",
        cardImage: "assets/projects/drawings-collection/images/drawings-collection-card.webp",
        imageAlt: "A hand-painted study of a swirling blue night sky with bright yellow stars.",
        resources: [
          {
            label: "View the drawings archive on Google Drive",
            url: "https://drive.google.com/drive/folders/11Fao4N3m88s3AKlu0bg3eLyCz-UNCBEc"
          }
        ]
      },
      {
        id: "old-snacks-photos",
        title: "Old Snacks Photos",
        category: "archives-curated-lists",
        section: "Personal Archives",
        kind: "Nostalgia collection",
        description: "A visual archive preserving packaging, memories, and notes about classic snacks.",
        tags: ["Photos", "Nostalgia", "Personal archive"],
        icon: "photo_library",
        presentation: "archive",
        image: "assets/projects/old-snacks-photos/images/university-snack-memory.webp",
        cardImage: "assets/projects/old-snacks-photos/images/old-snacks-photos-card.webp",
        imageAlt: "A packaged savory snack and dessert photographed during university days.",
        resources: [
          {
            label: "View the full snack photo gallery on Google Drive",
            url: "https://drive.google.com/drive/folders/1A9N7bCDXHXPM9Gnil5PI0q7YfjQafk08"
          }
        ]
      },
      {
        id: "pc-games-list",
        title: "PC Games List",
        category: "archives-curated-lists",
        section: "Curated Lists",
        kind: "Gaming catalog",
        description: "A curated catalog of favorite and notable PC games, with room for personal notes and discoveries.",
        tags: ["PC gaming", "Curated list", "Archive"],
        icon: "stadia_controller",
        presentation: "archive",
        image: "assets/projects/pc-games-list/images/pc-gaming.webp",
        cardImage: "assets/projects/pc-games-list/images/pc-games-list-card.webp",
        imageAlt: "Screenshot of a PC game library showing a grid of game titles.",
        resources: [
          {
            label: "Download the curated PC games list (TXT)",
            url: "assets/projects/pc-games-list/files/PC_Games_List.txt",
            download: true
          }
        ]
      }
    ]
  };

  if (typeof module !== "undefined" && module.exports) module.exports = catalog;
  if (root) root.PORTFOLIO_PROJECT_CATALOG = catalog;
}(typeof window !== "undefined" ? window : null));
