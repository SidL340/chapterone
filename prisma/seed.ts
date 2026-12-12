import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Chapter One (Nepal) database...");

  const adminPasswordHash = await bcrypt.hash("Admin@ChapterOne2026", 10);
  const studentPasswordHash = await bcrypt.hash("Student@2026", 10);

  // 1. Users (RBAC: Super Admin, Content Editor, Faculty, Warden, Student)
  const adminUser = await prisma.user.upsert({
    where: { email: "admin@chapterone.edu.np" },
    update: {},
    create: {
      name: "Sidharth Adhikari (Director)",
      email: "admin@chapterone.edu.np",
      phone: "+9779800000001",
      passwordHash: adminPasswordHash,
      role: "SUPER_ADMIN",
      kycStatus: "VERIFIED",
    },
  });

  const studentUser = await prisma.user.upsert({
    where: { phone: "+9779841234567" },
    update: {},
    create: {
      name: "Aarav Shrestha",
      email: "aarav.shrestha@chapterone.edu.np",
      phone: "+9779841234567",
      passwordHash: studentPasswordHash,
      role: "STUDENT",
      guardianPhone: "+9779851122334",
      kycStatus: "VERIFIED",
    },
  });

  await prisma.user.upsert({
    where: { email: "warden@chapterone.edu.np" },
    update: {},
    create: {
      name: "Bikash Gurung (Hostel Warden)",
      email: "warden@chapterone.edu.np",
      phone: "+9779800000002",
      passwordHash: adminPasswordHash,
      role: "WARDEN",
      kycStatus: "VERIFIED",
    },
  });

  await prisma.user.upsert({
    where: { email: "faculty@chapterone.edu.np" },
    update: {},
    create: {
      name: "Er. Subash Koirala (Lead Faculty)",
      email: "faculty@chapterone.edu.np",
      phone: "+9779800000003",
      passwordHash: adminPasswordHash,
      role: "FACULTY",
      kycStatus: "VERIFIED",
    },
  });

  // 2. Primary Branch (Putalisadak, Kathmandu)
  const kathmanduBranch = await prisma.branch.upsert({
    where: { slug: "putalisadak-kathmandu" },
    update: {},
    create: {
      name: "Chapter One Flagship — Putalisadak",
      slug: "putalisadak-kathmandu",
      address: "Putalisadak Chowk, Opposite Shankar Dev Campus Road, Kathmandu 44600, Nepal",
      city: "Kathmandu",
      phone: "+977 01-4438291",
      whatsappNumber: "9779800000001",
      email: "admissions@chapterone.edu.np",
      googleMapsEmbedUrl:
        "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3532.456224739393!2d85.320495!3d27.703198!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39eb19a64b5f13e1%3A0x28b2d0eacda46b98!2sPutalisadak%2C%20Kathmandu%2044600!5e0!3m2!1sen!2snp!4v1700000000000!5m2!1sen!2snp",
      googleMapsPlaceUrl: "https://maps.google.com/?q=Putalisadak+Kathmandu+Nepal",
      openingHours: "Open 24/7 (Study Sanctuary) • Office 6:00 AM – 8:00 PM",
      isPrimary: true,
      isActive: true,
    },
  });

  // 3. Site Settings & AI Layout Config
  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      brandName: "Chapter One",
      tagline: "Sanctuary • Academy • Living",
      heroHeadline: "A Sanctuary for Relentless Focus & Scholarly Triumph.",
      heroSubheadline:
        "Nepal's unified academic hub: 24/7 soundproof self-study desks, DRM-secured hybrid Zoom coaching, executive boys hostel suites, and free YouTube notes.",
      heroImageUrl:
        "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=1200&auto=format&fit=crop&q=80",
      admissionsWhatsapp: "9779800000001",
      admissionsPhone: "+977 980-0000001",
      supportEmail: "admissions@chapterone.edu.np",
      footerBio:
        "Chapter One unites silent 24/7 study libraries, live online/offline coaching with forensic anti-piracy protection, and disciplined boys hostel living in Kathmandu.",
      currencyCode: "NPR",
      currencySymbol: "Rs.",
      activeThemePreset: "OXFORD_SANCTUARY",
      aiDesignConfigJson: JSON.stringify({
        preset: "OXFORD_SANCTUARY",
        density: "balanced",
        sectionOrder: [
          "HERO",
          "SERVICES",
          "STUDY_MATRIX",
          "TESTIMONIALS",
          "BLOGS",
          "YOUTUBE",
          "SOCIAL_SHOWCASE",
          "EXAMS",
          "MAP_INQUIRY",
        ],
        autoGalleryAdaptation: true,
        accentColor: "#B8863B",
        contrastVerified: true,
      }),
      seoTitle: "Chapter One Nepal | 24/7 Self-Study Sanctuary, Coaching & Boys Hostel",
      seoDescription:
        "Reserve silent study desks in Kathmandu, join Lok Sewa, CEE & IOE live coaching with protected notes, or book Chapter One Boys Hostel beds.",
    },
  });

  // 4. Splash Notice & Promotional Offers
  const existingOffers = await prisma.splashOffer.count();
  if (existingOffers === 0) {
    await prisma.splashOffer.createMany({
      data: [
        {
          title: "2083/2027 Entrance & Lok Sewa Scholarship Batch Open",
          subtitle:
            "Get 25% OFF on combined 24/7 Study Desk + Hybrid Coaching + Boys Hostel admission before Mangsir 30.",
          badgeText: "LIMITED SEATS • EARLY BIRD",
          bannerImageUrl:
            "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=900&auto=format&fit=crop&q=80",
          ctaLabel: "Claim Offer via WhatsApp",
          ctaUrl: "/offers",
          whatsappPrefillText:
            "Namaste Chapter One! I want to inquire about the 25% Scholarship Combo Offer (Study Desk + Coaching + Hostel).",
          type: "SPLASH_MODAL",
          targetPages: JSON.stringify(["/", "/services", "/study-space"]),
          expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          showOncePerSession: true,
          priority: 10,
          isActive: true,
        },
        {
          title: "Free CEE & Lok Sewa Handwritten Notes + PYQ Vault Unlocked",
          subtitle: "Watch our YouTube marathons & download watermarked PDFs inside the portal.",
          badgeText: "NOTICE",
          ctaLabel: "Explore Notes",
          ctaUrl: "/resources",
          type: "TOP_TICKER",
          targetPages: JSON.stringify(["*"]),
          priority: 5,
          isActive: true,
        },
        {
          title: "Boys Hostel + 24x7 Reading Room All-Inclusive Bundle",
          subtitle: "Save Rs. 1,500/month when pairing a Double-Sharing Suite with a dedicated desk.",
          badgeText: "BEST VALUE",
          bannerImageUrl:
            "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=900&auto=format&fit=crop&q=80",
          ctaLabel: "Inquire Hostel Bundle",
          ctaUrl: "/inquiry",
          whatsappPrefillText:
            "Namaste Chapter One! Please share details for the Boys Hostel + 24x7 Study Desk Bundle.",
          type: "OFFER_CARD",
          targetPages: JSON.stringify(["/offers", "/hostel"]),
          expiresAt: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
          priority: 8,
          isActive: true,
        },
      ],
    });
  }

  // 5. Dynamic Services with Multi-Photo Galleries
  const existingServices = await prisma.service.count();
  if (existingServices === 0) {
    const studyService = await prisma.service.create({
      data: {
        slug: "silent-self-study-sanctuary",
        title: "24/7 Silent Self-Study Sanctuary",
        category: "STUDY_SPACE",
        shortSummary:
          "Acoustically insulated reading rooms with shift-based seat assignment, ergonomic chairs, keypad lockers, and dual-ISP fiber Wi-Fi.",
        fullDescription:
          "Built for serious Lok Sewa, CEE, IOE, CA, and UPSC/PSC aspirants who need uninterrupted concentration. Every student receives an assigned desk number, personal power & reading lamp, biometric turnstile access, and complimentary tea/coffee pantry access.",
        priceLabel: "From Rs. 1,800",
        billingCycle: "Monthly",
        featuresJson: JSON.stringify([
          "4 Flexible Shifts (Morning, Afternoon, Night & 24/7 Dedicated)",
          "Ergonomic high-back lumbar support chairs",
          "Personal keypad lockers & dedicated power socket",
          "Backup power inverter + dual-ISP gigabit Wi-Fi",
        ]),
        whatsappTemplate:
          "Namaste Chapter One! I want to reserve a seat in the Self-Study Sanctuary.",
        layoutStyle: "AUTO_AI",
        isFeatured: true,
        displayOrder: 1,
      },
    });

    await prisma.servicePhoto.createMany({
      data: [
        {
          serviceId: studyService.id,
          url: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=1000&auto=format&fit=crop&q=80",
          caption: "Main Silent Reading Hall — Floor 1",
          altText: "Quiet reading sanctuary desks at Chapter One",
          isCover: true,
          sortOrder: 0,
        },
        {
          serviceId: studyService.id,
          url: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=900&auto=format&fit=crop&q=80",
          caption: "Individual Partitioned Study Desks with Warm Lamps",
          altText: "Dedicated study cabin with lamp",
          isCover: false,
          sortOrder: 1,
        },
        {
          serviceId: studyService.id,
          url: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=900&auto=format&fit=crop&q=80",
          caption: "Discussion & Doubt-Clearing Lounge",
          altText: "Collaborative study lounge",
          isCover: false,
          sortOrder: 2,
        },
      ],
    });

    const coachingService = await prisma.service.create({
      data: {
        slug: "hybrid-tuition-and-drm-coaching",
        title: "Hybrid Tuition & Live Zoom Masterclasses",
        category: "COACHING",
        shortSummary:
          "Physical classroom and embedded Zoom live tuition with forensic watermarked recordings and offline watch-later cache.",
        fullDescription:
          "Experience seamless online + offline preparation for Lok Sewa, IOE Engineering, CEE Medical, and +2 Science. Join live Zoom sessions directly inside your portal without leaked links, and revise recorded lectures inside our anti-piracy encrypted player.",
        priceLabel: "From Rs. 3,500",
        billingCycle: "Monthly",
        featuresJson: JSON.stringify([
          "In-browser Zoom Web SDK live sessions (zero link leaks)",
          "Anti-screenshot & dynamic student forensic watermarking",
          "Save encrypted lectures offline inside app cache",
          "Weekly mock tests & handwritten PDF note bundles",
        ]),
        whatsappTemplate:
          "Namaste Chapter One! I want details on Hybrid Coaching Batches & timings.",
        layoutStyle: "AUTO_AI",
        isFeatured: true,
        displayOrder: 2,
      },
    });

    await prisma.servicePhoto.createMany({
      data: [
        {
          serviceId: coachingService.id,
          url: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=1000&auto=format&fit=crop&q=80",
          caption: "Interactive Smartboard Hybrid Classroom",
          altText: "Instructor teaching hybrid coaching batch",
          isCover: true,
          sortOrder: 0,
        },
        {
          serviceId: coachingService.id,
          url: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900&auto=format&fit=crop&q=80",
          caption: "Protected Online Portal & DRM Playback",
          altText: "Student attending live class on laptop",
          isCover: false,
          sortOrder: 1,
        },
      ],
    });

    const hostelService = await prisma.service.create({
      data: {
        slug: "executive-boys-hostel-residences",
        title: "Executive Boys Hostel Residences",
        category: "HOSTEL",
        shortSummary:
          "Single, double, and triple-sharing rooms with hygienic 3-meal mess, laundry, warden supervision, and zero-commute study room access.",
        fullDescription:
          "Designed for out-of-valley students coming to Kathmandu for intensive exam prep. Includes balanced home-style meals, RO purified drinking water, biometric curfew gates with guardian SMS sync, and complimentary study desk priority.",
        priceLabel: "From Rs. 11,500",
        billingCycle: "Monthly",
        featuresJson: JSON.stringify([
          "Single Deluxe, Double & Triple Sharing rooms",
          "3 hot nutritious meals + evening tea daily",
          "Biometric curfew gate pass & parent alerts",
          "Housekeeping, laundry & 24/7 resident warden",
        ]),
        whatsappTemplate:
          "Namaste Chapter One! I am looking for Boys Hostel bed availability & monthly fee details.",
        layoutStyle: "AUTO_AI",
        isFeatured: true,
        displayOrder: 3,
      },
    });

    await prisma.servicePhoto.createMany({
      data: [
        {
          serviceId: hostelService.id,
          url: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=1000&auto=format&fit=crop&q=80",
          caption: "Clean, Sunlit Twin-Sharing Boys Suite",
          altText: "Boys hostel twin room at Chapter One",
          isCover: true,
          sortOrder: 0,
        },
        {
          serviceId: hostelService.id,
          url: "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=900&auto=format&fit=crop&q=80",
          caption: "Single Deluxe Study-Integrated Bedroom",
          altText: "Single hostel room with desk",
          isCover: false,
          sortOrder: 1,
        },
        {
          serviceId: hostelService.id,
          url: "https://images.unsplash.com/photo-1544148103-0773bf10d330?w=900&auto=format&fit=crop&q=80",
          caption: "Hygienic Dining Hall & Mess",
          altText: "Hostel dining area",
          isCover: false,
          sortOrder: 2,
        },
      ],
    });
  }

  // 6. Blogs with Several Photos
  const existingBlogs = await prisma.blogPost.count();
  if (existingBlogs === 0) {
    const blog1 = await prisma.blogPost.create({
      data: {
        slug: "how-to-crack-lok-sewa-and-entrance-with-10-hour-deep-work",
        title: "How Top Rankers Structure 10-Hour Deep Work Blocks Without Burnout",
        excerpt:
          "Inside the exact morning-to-night focus routine used by Chapter One scholarship holders preparing for Lok Sewa, CEE, and IOE.",
        contentMarkdown:
          "### Why Environment Beats Willpower\n\nPreparing inside a crowded bedroom invites constant interruptions. At Chapter One, students follow **90-minute Pomodoro sprints** inside acoustically dampened halls.\n\n### The 3-Block Framework\n- **Block 1 (06:00 AM – 10:00 AM):** Core conceptual subjects & numerical problem solving.\n- **Block 2 (12:00 PM – 04:00 PM):** Live coaching class + active note consolidation.\n- **Block 3 (06:00 PM – 09:30 PM):** Past Year Question (PYQ) drills and active recall.\n\nCombine this discipline with zero-commute hostel living and high-nutrition meals to reclaim 2.5 extra study hours every single day.",
        category: "Study Strategy",
        tagsJson: JSON.stringify(["Lok Sewa", "Deep Work", "CEE", "Time Management"]),
        readingMinutes: 6,
        galleryLayout: "AUTO_AI",
        status: "PUBLISHED",
        authorId: adminUser.id,
      },
    });

    await prisma.blogPhoto.createMany({
      data: [
        {
          blogId: blog1.id,
          url: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=1000&auto=format&fit=crop&q=80",
          caption: "Morning revision block with handwritten notes",
          altText: "Student writing exam revision notes",
          isCover: true,
          sortOrder: 0,
        },
        {
          blogId: blog1.id,
          url: "https://images.unsplash.com/photo-1513258496099-48168024aec0?w=900&auto=format&fit=crop&q=80",
          caption: "Focused computer-based mock exam practice",
          altText: "Student studying on laptop",
          isCover: false,
          sortOrder: 1,
        },
        {
          blogId: blog1.id,
          url: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=900&auto=format&fit=crop&q=80",
          caption: "Structured textbook shelf & PYQ binders",
          altText: "Stack of academic books",
          isCover: false,
          sortOrder: 2,
        },
      ],
    });

    const blog2 = await prisma.blogPost.create({
      data: {
        slug: "inside-chapter-one-boys-hostel-and-study-ecosystem",
        title: "Inside Chapter One: Why Integrated Study + Hostel + Coaching Matters",
        excerpt:
          "A photo tour of our Putalisadak campus showing how we eliminated transit fatigue and food compromise for students across Nepal.",
        contentMarkdown:
          "### Built for Students Moving to Kathmandu\n\nEvery year thousands of bright students arrive in Kathmandu and lose months adjusting to noisy rented rooms, unhealthy meals, and erratic internet.\n\n### One Campus, Total Peace of Mind\nFrom biometric gate passes that reassure parents back home to 24/7 inverter-backed reading desks two floors away, Chapter One turns your living environment into your competitive edge.",
        category: "Campus Life",
        tagsJson: JSON.stringify(["Kathmandu", "Boys Hostel", "Campus Tour"]),
        readingMinutes: 4,
        galleryLayout: "AUTO_AI",
        status: "PUBLISHED",
        authorId: adminUser.id,
      },
    });

    await prisma.blogPhoto.createMany({
      data: [
        {
          blogId: blog2.id,
          url: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1000&auto=format&fit=crop&q=80",
          caption: "Peer mentorship & weekend group problem solving",
          altText: "Students collaborating at campus",
          isCover: true,
          sortOrder: 0,
        },
        {
          blogId: blog2.id,
          url: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=900&auto=format&fit=crop&q=80",
          caption: "Twin-sharing executive hostel room",
          altText: "Clean hostel beds",
          isCover: false,
          sortOrder: 1,
        },
      ],
    });
  }

  // 7. Social Links & Showcase
  if ((await prisma.socialLink.count()) === 0) {
    await prisma.socialLink.createMany({
      data: [
        {
          platform: "YOUTUBE",
          label: "Chapter One Official",
          handle: "@ChapterOneNepal",
          url: "https://youtube.com",
          followerCountText: "185K+ Subscribers",
          isFeaturedInShowcase: true,
          sortOrder: 1,
        },
        {
          platform: "INSTAGRAM",
          label: "Instagram",
          handle: "@chapterone.nepal",
          url: "https://instagram.com",
          followerCountText: "42K+ Followers",
          isFeaturedInShowcase: true,
          sortOrder: 2,
        },
        {
          platform: "FACEBOOK",
          label: "Facebook",
          handle: "/ChapterOneAcademyNP",
          url: "https://facebook.com",
          followerCountText: "68K+ Community",
          isFeaturedInShowcase: true,
          sortOrder: 3,
        },
        {
          platform: "TELEGRAM",
          label: "Telegram Notes Channel",
          handle: "t.me/ChapterOneNotes",
          url: "https://t.me",
          followerCountText: "35K+ Aspirants",
          isFeaturedInShowcase: true,
          sortOrder: 4,
        },
        {
          platform: "WHATSAPP_CHANNEL",
          label: "WhatsApp Exam Alerts",
          handle: "+977 980-0000001",
          url: "https://wa.me/9779800000001",
          followerCountText: "Daily Notices",
          isFeaturedInShowcase: true,
          sortOrder: 5,
        },
      ],
    });
  }

  if ((await prisma.socialShowcaseItem.count()) === 0) {
    await prisma.socialShowcaseItem.createMany({
      data: [
        {
          platform: "INSTAGRAM",
          title: "Inside a 5:30 AM Morning Shift at Putalisadak",
          postUrl: "https://instagram.com",
          thumbnailUrl:
            "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=700&auto=format&fit=crop&q=80",
          caption: "Full silence, hot tea, and 48 desks locked in for Lok Sewa & CEE prep.",
          publishedLabel: "Reel • 48K views",
          sortOrder: 1,
        },
        {
          platform: "YOUTUBE",
          title: "Lok Sewa Constitution Articles Trick (15-Min Marathon)",
          postUrl: "https://youtube.com",
          thumbnailUrl:
            "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=700&auto=format&fit=crop&q=80",
          caption: "Free PDF revision sheet linked directly inside Chapter One Resources.",
          publishedLabel: "Video • 112K views",
          sortOrder: 2,
        },
        {
          platform: "FACEBOOK",
          title: "Congratulations to 2082 IOE & CEE Top 50 Scholars!",
          postUrl: "https://facebook.com",
          thumbnailUrl:
            "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=700&auto=format&fit=crop&q=80",
          caption: "Felicitation ceremony at our Kathmandu Flagship Campus.",
          publishedLabel: "Album • 2.4K likes",
          sortOrder: 3,
        },
      ],
    });
  }

  // 8. Study Shifts & 48 Desks
  const shiftData = [
    {
      code: "MORNING",
      name: "Morning Focus",
      timeRange: "06:00 AM – 12:00 PM",
      startHour: 6,
      endHour: 12,
      monthlyPrice: 1800,
      badgeText: "High Energy",
      description: "Quiet morning hours, natural daylight, complimentary hot chiya/coffee.",
    },
    {
      code: "EVENING",
      name: "Afternoon & Twilight",
      timeRange: "12:00 PM – 06:00 PM",
      startHour: 12,
      endHour: 18,
      monthlyPrice: 1900,
      badgeText: "Peak Productivity",
      description: "Ideal for +2/Bachelor college students and post-class revision.",
    },
    {
      code: "NIGHT",
      name: "Night Owls Syndicate",
      timeRange: "06:00 PM – 12:00 AM",
      startHour: 18,
      endHour: 24,
      monthlyPrice: 2000,
      badgeText: "Zero Distractions",
      description: "Pin-drop silence, warm reading lamps, 24/7 security guard.",
    },
    {
      code: "FULL_DAY_24X7",
      name: "All-Access 24x7 Dedicated",
      timeRange: "Round-the-Clock (24 Hours)",
      startHour: 0,
      endHour: 24,
      monthlyPrice: 3500,
      badgeText: "Personal Reserved Desk",
      description: "Permanent personal desk with lockable storage locker & dedicated socket.",
    },
  ];

  const shiftMap: Record<string, string> = {};
  for (const s of shiftData) {
    const up = await prisma.studyShift.upsert({
      where: { code: s.code },
      update: {},
      create: s,
    });
    shiftMap[s.code] = up.id;
  }

  if ((await prisma.studySeat.count()) === 0) {
    const rows = ["A", "B", "C", "D", "E", "F"];
    for (let r = 0; r < rows.length; r++) {
      for (let col = 1; col <= 8; col++) {
        const isWindow = col === 1 || col === 8;
        const isLocker = r === 0 || r === 5;
        const isDual = r === 2 && (col === 4 || col === 5);
        let tier = "STANDARD";
        if (isDual) tier = "DUAL_MONITOR";
        else if (isWindow) tier = "WINDOW_VIEW";
        else if (isLocker) tier = "LOCKER_ATTACHED";

        const seat = await prisma.studySeat.create({
          data: {
            branchId: kathmanduBranch.id,
            seatNumber: `${rows[r]}${col}`,
            floor: 1,
            row: rows[r],
            col,
            tier,
            hasPowerSocket: true,
            hasReadingLamp: true,
            hasErgoChair: tier !== "STANDARD",
          },
        });

        const hash = (r * 8 + col) % 7;
        if (hash === 2 || hash === 5) {
          await prisma.seatBooking.create({
            data: {
              userId: studentUser.id,
              seatId: seat.id,
              shiftId: shiftMap["MORNING"],
              startDate: new Date(),
              endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
              monthlyAmount: 1800,
              qrTokenSecret: `CH1-${seat.seatNumber}-MORNING`,
            },
          });
        }
      }
    }
  }

  // 9. Hostel Rooms & Beds
  if ((await prisma.hostelRoom.count()) === 0) {
    const r101 = await prisma.hostelRoom.create({
      data: {
        branchId: kathmanduBranch.id,
        roomNumber: "101",
        floor: 1,
        roomType: "SINGLE_DELUXE",
        hasAC: true,
        hasAttachedWashroom: true,
        monthlyRent: 16500,
        depositAmount: 10000,
      },
    });
    const bed101a = await prisma.hostelBed.create({
      data: { roomId: r101.id, bedLabel: "Bed A", isOccupied: true },
    });
    await prisma.bedBooking.create({
      data: {
        userId: studentUser.id,
        bedId: bed101a.id,
        monthlyRent: 16500,
        depositPaid: 10000,
        courseLabel: "Lok Sewa Section Officer",
      },
    });

    const r102 = await prisma.hostelRoom.create({
      data: {
        branchId: kathmanduBranch.id,
        roomNumber: "102",
        floor: 1,
        roomType: "DOUBLE_SHARING",
        hasAC: true,
        hasAttachedWashroom: true,
        monthlyRent: 13500,
        depositAmount: 8000,
      },
    });
    await prisma.hostelBed.createMany({
      data: [
        { roomId: r102.id, bedLabel: "Bed A", isOccupied: false },
        { roomId: r102.id, bedLabel: "Bed B", isOccupied: false },
      ],
    });

    const r201 = await prisma.hostelRoom.create({
      data: {
        branchId: kathmanduBranch.id,
        roomNumber: "201",
        floor: 2,
        roomType: "TRIPLE_SHARING",
        hasAC: false,
        hasAttachedWashroom: false,
        monthlyRent: 11500,
        depositAmount: 6000,
      },
    });
    await prisma.hostelBed.createMany({
      data: [
        { roomId: r201.id, bedLabel: "Bed A", isOccupied: false },
        { roomId: r201.id, bedLabel: "Bed B", isOccupied: false },
        { roomId: r201.id, bedLabel: "Bed C", isOccupied: false },
      ],
    });
  }

  // 10. Coaching Batches, Recorded Lectures, Notes, Exams, YouTube
  if ((await prisma.coachingBatch.count()) === 0) {
    const b1 = await prisma.coachingBatch.create({
      data: {
        title: "Lok Sewa Kharidar & Nayab Subba Complete Batch 2083",
        targetExam: "Lok Sewa Aayog (PSC Nepal)",
        instructorName: "Prof. Madhav Pokharel",
        instructorTitle: "Former Under-Secretary & Governance Specialist (15+ yrs)",
        instructorAvatar:
          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80",
        mode: "ONLINE_HYBRID",
        nextClassTitle: "Constitution of Nepal 2072 & Federal Governance Structure",
        nextClassTime: "Today, 06:30 PM NST",
        nextClassDuration: 90,
        zoomMeetingId: "983-441-2901",
        zoomPasscode: "CH1-SECURE-99",
        isLiveNow: true,
        totalStudents: 280,
        monthlyFee: 3500,
        thumbnailUrl:
          "https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=600&auto=format&fit=crop&q=80",
        scheduleText: "Sun–Fri • 06:30 PM – 08:00 PM NST",
      },
    });

    await prisma.enrollment.create({
      data: { userId: studentUser.id, batchId: b1.id, status: "ACTIVE" },
    });

    await prisma.recordedLecture.createMany({
      data: [
        {
          batchId: b1.id,
          title: "Fundamental Rights & Constitutional Remedies (Part 3 Deep Dive)",
          subject: "Nepali Polity & Law",
          durationLabel: "1 hr 24 mins",
          recordedDate: "28 Mangsir 2083",
          streamUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
          allowOfflineSave: true,
          hasNotesAttached: true,
          notesTitle: "Constitution_Part3_Handwritten_Notes.pdf",
        },
        {
          batchId: b1.id,
          title: "IQ & Quantitative Aptitude Shortcuts for First Paper",
          subject: "IQ & Reasoning",
          durationLabel: "1 hr 10 mins",
          recordedDate: "25 Mangsir 2083",
          streamUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
          allowOfflineSave: true,
          hasNotesAttached: true,
          notesTitle: "IQ_Rapid_Tricks_Workbook.pdf",
        },
      ],
    });

    await prisma.coachingBatch.create({
      data: {
        title: "IOE Engineering & CEE Medical Entrance Intensive",
        targetExam: "IOE / CEE Nepal 2083",
        instructorName: "Er. Subash Koirala",
        instructorTitle: "Pulchowk Campus Gold Medalist • Physics & Calculus",
        instructorAvatar:
          "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80",
        mode: "ONLINE_HYBRID",
        nextClassTitle: "Electrostatics & Gauss Law Multi-Concept Numericals",
        nextClassTime: "Tomorrow, 07:00 AM NST",
        nextClassDuration: 120,
        isLiveNow: false,
        totalStudents: 215,
        monthlyFee: 4500,
        thumbnailUrl:
          "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=600&auto=format&fit=crop&q=80",
        scheduleText: "Sun–Fri • 07:00 AM – 09:00 AM NST",
      },
    });
  }

  if ((await prisma.noteResource.count()) === 0) {
    await prisma.noteResource.createMany({
      data: [
        {
          title: "Lok Sewa GK & Samasamayik 2083 Master Compendium",
          exam: "Lok Sewa Aayog",
          subject: "General Knowledge",
          type: "HANDWRITTEN_NOTES",
          pagesCount: 54,
          fileSize: "5.8 MB",
          isFree: true,
          downloadCount: 4120,
          youtubeVideoId: "yt-np-1",
        },
        {
          title: "IOE & CEE Physics High-Yield Formula Handbook",
          exam: "IOE / CEE Entrance",
          subject: "Physics",
          type: "FORMULA_SHEET",
          pagesCount: 24,
          fileSize: "2.4 MB",
          isFree: true,
          downloadCount: 6890,
          youtubeVideoId: "yt-np-2",
        },
        {
          title: "10-Year Solved CEE Biology & Zoology Question Bank",
          exam: "CEE Medical",
          subject: "Biology",
          type: "PYQ_SOLUTION",
          pagesCount: 98,
          fileSize: "11.2 MB",
          isFree: false,
          downloadCount: 1940,
        },
      ],
    });
  }

  if ((await prisma.examAlert.count()) === 0) {
    await prisma.examAlert.createMany({
      data: [
        {
          examName: "Lok Sewa Aayog — Nayab Subba (Non-Gazetted 1st Class)",
          conductingBody: "Public Service Commission Nepal",
          category: "GOVT_CIVIL",
          applicationDeadline: "2083 Poush 28",
          admitCardDate: "2083 Magh 20",
          examDate: "2083 Falgun 09",
          resultDate: "2083 Chaitra 15",
          officialNotificationUrl: "https://psc.gov.np",
          status: "REGISTRATION_OPEN",
        },
        {
          examName: "MECEE-BL (CEE Medical Common Entrance Examination)",
          conductingBody: "Medical Education Commission (MEC)",
          category: "MEDICAL",
          applicationDeadline: "2083 Magh 15",
          admitCardDate: "2083 Falgun 10",
          examDate: "2083 Falgun 22",
          resultDate: "2083 Chaitra 05",
          officialNotificationUrl: "https://mec.gov.np",
          status: "UPCOMING",
        },
        {
          examName: "IOE BE/B.Arch Entrance Examination",
          conductingBody: "Institute of Engineering, TU Pulchowk",
          category: "ENGINEERING",
          applicationDeadline: "2083 Bhadra 15",
          admitCardDate: "2083 Bhadra 25",
          examDate: "2083 Ashoj 04",
          resultDate: "2083 Ashoj 18",
          officialNotificationUrl: "https://entrance.ioe.edu.np",
          status: "UPCOMING",
        },
      ],
    });
  }

  if ((await prisma.youTubeVideo.count()) === 0) {
    await prisma.youTubeVideo.createMany({
      data: [
        {
          videoCode: "yt-np-1",
          title: "Nepal Current Affairs & Budget 2083/84 Complete Revision",
          thumbnailUrl:
            "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&auto=format&fit=crop&q=80",
          viewsLabel: "118K views",
          publishedText: "4 days ago",
          duration: "32:14",
          category: "Lok Sewa GK",
        },
        {
          videoCode: "yt-np-2",
          title: "Top 50 IOE & CEE Physics Numericals Solved Step-by-Step",
          thumbnailUrl:
            "https://images.unsplash.com/photo-1509228468518-180dd4864904?w=600&auto=format&fit=crop&q=80",
          viewsLabel: "76K views",
          publishedText: "1 week ago",
          duration: "58:40",
          category: "Entrance Marathon",
        },
        {
          videoCode: "yt-np-3",
          title: "Constitution of Nepal 2072 Memory Tricks | 100% Exam Retention",
          thumbnailUrl:
            "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=600&auto=format&fit=crop&q=80",
          viewsLabel: "194K views",
          publishedText: "2 weeks ago",
          duration: "41:20",
          category: "Governance",
        },
      ],
    });
  }

  // 11. Organizational Records: Testimonials, Faculty, FAQs, Jobs, Legal, Sample Inquiry & Invoice
  if ((await prisma.testimonial.count()) === 0) {
    await prisma.testimonial.createMany({
      data: [
        {
          studentName: "Prashant Paudel",
          examAndRank: "IOE Pulchowk Rank 24 • Civil Engineering",
          quote:
            "Booking a 24x7 desk at Chapter One Putalisadak completely transformed my consistency. Zero noise, zero power cuts, and super fast doubt clearing.",
          vertical: "STUDY_SPACE",
          rating: 5,
          sortOrder: 1,
        },
        {
          studentName: "Sushmita Adhikari",
          examAndRank: "Lok Sewa Recommended — Section Officer",
          quote:
            "The YouTube notes combined with evening live Zoom mock tests helped me revise the entire Constitution in half the time.",
          vertical: "COACHING",
          rating: 5,
          sortOrder: 2,
        },
        {
          studentName: "Roshan Karki",
          examAndRank: "CEE MBBS Scholarship — Maharajgunj",
          quote:
            "Living at the Chapter One Boys Hostel saved me 2 hours of Kathmandu traffic daily. Clean rooms, great food, and study-first peers.",
          vertical: "HOSTEL",
          rating: 5,
          sortOrder: 3,
        },
      ],
    });
  }

  if ((await prisma.facultyMember.count()) === 0) {
    await prisma.facultyMember.createMany({
      data: [
        {
          name: "Prof. Madhav Pokharel",
          designation: "Lead Mentor — Lok Sewa & Public Administration",
          bio: "15+ years mentoring civil service aspirants across Nepal with structured constitutional & administrative frameworks.",
          subjects: "Nepali Polity, Governance, Public Management",
          experienceYears: 15,
          avatarUrl:
            "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80",
          sortOrder: 1,
        },
        {
          name: "Er. Subash Koirala",
          designation: "Head of Science & Engineering Entrance",
          bio: "IOE Pulchowk alumnus specializing in high-speed quantitative problem solving for IOE & CEE.",
          subjects: "Physics, Applied Calculus, Mechanics",
          experienceYears: 9,
          avatarUrl:
            "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&auto=format&fit=crop&q=80",
          sortOrder: 2,
        },
      ],
    });
  }

  if ((await prisma.faqItem.count()) === 0) {
    await prisma.faqItem.createMany({
      data: [
        {
          question: "How does seat assignment work in the Chapter One Self-Study Sanctuary?",
          answer:
            "You choose your preferred shift (Morning, Afternoon, Night, or 24/7 Dedicated) and pick an exact green available desk on the floor plan. Once confirmed, that seat is locked for your shift and synced with your QR entry pass.",
          category: "STUDY_ROOM",
          sortOrder: 1,
        },
        {
          question: "Can I save online coaching videos to watch later without internet?",
          answer:
            "Yes. Our coaching player supports encrypted in-app offline caching so you can save lectures inside the portal for offline revision. Downloading raw MP4 files outside the website or sharing screen captures is strictly blocked with dynamic forensic watermarks.",
          category: "DRM_TECH",
          sortOrder: 2,
        },
        {
          question: "What is included in the Boys Hostel monthly rent?",
          answer:
            "Monthly rent covers your furnished bed and wardrobe, 3 nutritious daily meals plus evening tea, purified RO water, high-speed Wi-Fi, housekeeping, laundry, and 24/7 resident warden security.",
          category: "HOSTEL",
          sortOrder: 3,
        },
        {
          question: "How do inquiries and payments work in Nepal?",
          answer:
            "Submitting any inquiry automatically logs your request and connects you directly to our Kathmandu admissions desk on WhatsApp. Payments support eSewa, Khalti, Fonepay QR, ConnectIPS, and direct campus desk settlement in NPR.",
          category: "PAYMENTS",
          sortOrder: 4,
        },
      ],
    });
  }

  if ((await prisma.jobOpening.count()) === 0) {
    await prisma.jobOpening.createMany({
      data: [
        {
          title: "Senior CEE Biology / Chemistry Faculty",
          department: "Academic Coaching",
          location: "Putalisadak, Kathmandu (Hybrid)",
          employmentType: "Full-time",
          description:
            "Conduct morning/evening hybrid classes, author high-yield notes PDFs, and mentor medical entrance aspirants.",
        },
        {
          title: "Night Shift Library & Hostel Operations Coordinator",
          department: "Campus Operations",
          location: "Putalisadak, Kathmandu",
          employmentType: "Full-time",
          description:
            "Oversee evening/night sanctuary quiet discipline, biometric gate passes, and resident student support.",
        },
      ],
    });
  }

  if ((await prisma.legalPage.count()) === 0) {
    await prisma.legalPage.createMany({
      data: [
        {
          slug: "privacy-policy",
          title: "Privacy Policy & Data Protection",
          contentMarkdown:
            "### Data Usage\nChapter One collects your name, phone number, email, and KYC documentation strictly for seat allotment, hostel safety compliance, parent curfew notifications, and DRM lecture watermarking.\n\n### Forensic Watermarking Notice\nAll streamed video lectures and downloaded PDF notes carry embedded student identifiers to deter unauthorized redistribution.",
        },
        {
          slug: "terms",
          title: "Terms of Service & Academic Code",
          contentMarkdown:
            "### Campus Conduct\nSilence must be maintained inside reading zones at all times. Subscriptions are non-transferable. Attempting to screen-record, scrape, or redistribute paid coaching content results in immediate account termination without refund.",
        },
        {
          slug: "hostel-rules",
          title: "Boys Hostel Rules & Curfew Policy",
          contentMarkdown:
            "### Curfew & Gate Pass\nStandard hostel curfew is 10:00 PM NST. Residents staying out late for library or family travel must generate a Digital Gate Pass approved by the Resident Warden.",
        },
      ],
    });
  }

  if ((await prisma.inquiry.count()) === 0) {
    await prisma.inquiry.create({
      data: {
        studentName: "Rabin Basnet",
        phone: "+9779849001122",
        email: "rabin@example.com",
        branchId: kathmanduBranch.id,
        vertical: "COMBO",
        targetExam: "Lok Sewa Nayab Subba",
        preferredMode: "24/7 Desk + Hostel",
        message: "Looking for twin-sharing AC bed and full-day desk starting next Sunday.",
        sourcePage: "/inquiry",
        whatsappSent: true,
        status: "NEW",
      },
    });
  }

  if ((await prisma.invoice.count()) === 0) {
    await prisma.invoice.create({
      data: {
        invoiceNumber: "CH1-2083-0001",
        userId: studentUser.id,
        category: "STUDY_ROOM",
        amountNpr: 1800,
        dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        paymentMethod: "ESEWA",
        status: "PENDING",
      },
    });
  }

  console.log("Database seed completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
