/* Shared public catalog data used by the home page and Projects page. */
(function (root) {
  const catalog = {
    categories: [
      {
        id: "spreadsheets-tools-guides",
        name: "Spreadsheets, Tools & Guides",
        icon: "table_chart",
        description: "Calculators, troubleshooting guides, and practical reference guides."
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
        description: "Drawings, practice studies, and illustrated bilingual charts."
      },
      {
        id: "archives-curated-lists",
        name: "Archives & Curated Lists",
        icon: "inventory_2",
        description: "Personal photo archives and curated gaming lists."
      }
    ],
    projects: [
      {
        id: "roi-sheet",
        title: "ROI Sheet",
        category: "spreadsheets-tools-guides",
        section: "Financial Tools",
        kind: "Spreadsheet calculator",
        description: "A structured return-on-investment calculator for comparing costs, margins, and projected profitability.",
        tags: ["ROI", "Cost planning", "Profitability"],
        icon: "monitoring"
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
        resources: [
          {
            label: "Download blank workbook (XLSX)",
            url: "assets/projects/amazon-sheet/files/Amazon_FBA_Calculator_Public.xlsx",
            download: true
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
        description: "A plain-language guide to billing cycles, statement balances, fees, and installment plans, with worked EGP examples and notes to check current bank terms.",
        tags: ["Credit cards", "Egypt", "Financial literacy"],
        icon: "credit_card",
        resources: [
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
        resources: [
          {
            label: "Download blank personal info template (DOCX)",
            url: "assets/projects/personal-info-template/files/Personal_Info_Template_Public.docx",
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
        image: "assets/projects/personal-pc-build/images/bios-update.webp",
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
        imageAlt: "Retired laptop used as a Linux home server, with its terminal display blurred to hide network details."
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
        image: "assets/projects/led-bulb-teardown/images/led-bulb-teardown.webp",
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
        image: "assets/projects/soundcore-r50i-pcb-inspection/images/board-detail.webp",
        imageAlt: "Close-up of the charging-case circuit board and USB connector, with its identifying label cropped out."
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
        resources: [
          {
            label: "View sanitized project overview",
            url: "assets/projects/tracking-pixel/files/Tracking_Pixel_Overview.html"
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
        icon: "smartphone"
      },
      {
        id: "workspace-hardware-sketches",
        title: "Workspace & Hardware Sketches",
        category: "sketchbook-visual-notes",
        section: "Still Life & Everyday Tech Studies",
        kind: "Pencil studies",
        description: "Observational drawings of a desk setup, an Acer desktop tower with an HP printer, a Katron CRT television, and a bedside lamp.",
        tags: ["Workspace", "Hardware", "Still life"],
        icon: "desktop_windows"
      },
      {
        id: "objects-and-apparel",
        title: "Objects & Apparel",
        category: "sketchbook-visual-notes",
        section: "Still Life & Everyday Tech Studies",
        kind: "Pencil studies",
        description: "Detailed studies of custom Air Force-style sneakers and familiar household objects.",
        tags: ["Sneaker study", "Household objects", "Observation"],
        icon: "checkroom"
      },
      {
        id: "portraits-and-figures",
        title: "Portraits & Figures",
        category: "sketchbook-visual-notes",
        section: "Characters, Creatures & Surreal Concepts",
        kind: "Character sketches",
        description: "Character studies, expressive faces, and anime-inspired portraits exploring pose and expression.",
        tags: ["Portraits", "Figures", "Character design"],
        icon: "face"
      },
      {
        id: "surreal-imaginative-doodles",
        title: "Surreal & Imaginative Doodles",
        category: "sketchbook-visual-notes",
        section: "Characters, Creatures & Surreal Concepts",
        kind: "Concept sketches",
        description: "Playful concepts including a skeleton and banana study, a mechanical claw tending a flower, imaginative creatures, insects, and animal studies of a penguin, cat, and dog.",
        tags: ["Concept art", "Creatures", "Animal studies"],
        icon: "pets"
      },
      {
        id: "art-fundamentals-practice-sheets",
        title: "Art Fundamentals & Practice Sheets",
        category: "sketchbook-visual-notes",
        section: "Art Fundamentals & Practice Sheets",
        kind: "Drawing exercises",
        description: "Practice sheets for B, H, and HB graphite grades, rule-of-thirds grids, light and dark contrast, shaded 3D forms, and geometric shape breakdowns.",
        tags: ["Graphite grades", "Composition", "Shading"],
        icon: "grid_4x4"
      },
      {
        id: "solar-system-milky-way-diagram",
        title: "Solar System & Milky Way Diagram",
        category: "sketchbook-visual-notes",
        section: "Illustrated Bilingual Reference Charts",
        kind: "English & Arabic chart",
        description: "A hand-drawn astronomy map of the Sun, planets, the Moon, Io, Europa, Ganymede, Callisto, Titan, and Rhea; the Asteroid and Kuiper belts; Ceres, Pluto, Makemake, and Eris; comets; and an annotated solar orbital velocity of 70,000 km/hr.",
        tags: ["Astronomy", "Bilingual reference", "Hand-drawn"],
        icon: "public"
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
        imageAlt: "Hand-drawn bilingual English and Arabic reference chart comparing electrical plug types."
      },
      {
        id: "morse-code-pigpen-reference",
        title: "Morse Code & Pigpen Cipher Reference",
        category: "sketchbook-visual-notes",
        section: "Illustrated Bilingual Reference Charts",
        kind: "Cipher reference",
        description: "A hand-drawn lookup chart for Morse code letters, numbers, and punctuation alongside grid-based Pigpen cipher keys.",
        tags: ["Morse code", "Pigpen cipher", "Reference chart"],
        icon: "key"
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
        image: "assets/projects/old-snacks-photos/images/university-snack-memory.webp",
        imageAlt: "A packaged savory snack and dessert photographed during university days."
      },
      {
        id: "pc-games-list",
        title: "PC Games List",
        category: "archives-curated-lists",
        section: "Curated Lists",
        kind: "Gaming catalog",
        description: "A curated catalog of favorite and notable PC games, with room for personal notes and discoveries.",
        tags: ["PC gaming", "Curated list", "Archive"],
        icon: "stadia_controller"
      }
    ]
  };

  if (typeof module !== "undefined" && module.exports) module.exports = catalog;
  if (root) root.PORTFOLIO_PROJECT_CATALOG = catalog;
}(typeof window !== "undefined" ? window : null));
