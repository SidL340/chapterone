import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const forceSeed = process.argv.includes("--force");
  if (!forceSeed) {
    const [existingSettings, branchCount] = await Promise.all([
      prisma.siteSettings.findUnique({ where: { id: "default" } }),
      prisma.branch.count(),
    ]);
    if (existingSettings && branchCount > 0) {
      console.log("Chapter One database already seeded — skipping duplicate seed.");
      return;
    }
  }

  console.log("Seeding Chapter One (Nepal) database...");

  const adminPasswordHash = await bcrypt.hash("Admin@ChapterOne2026", 10);
  const studentPasswordHash = await bcrypt.hash("Student@2026", 10);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@chapterone.edu.np" },
    update: {},
    create: {
      name: "Sidharth Adhikari",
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
      kycStatus: "VERIFIED",
    },
  });

  await prisma.user.upsert({
    where: { email: "faculty@chapterone.edu.np" },
    update: {},
    create: {
      name: "Er. Subash Koirala",
      email: "faculty@chapterone.edu.np",
      phone: "+9779800000003",
      passwordHash: adminPasswordHash,
      role: "FACULTY",
      kycStatus: "VERIFIED",
    },
  });

  // Primary Branch (Putalisadak, Kathmandu)
  const kathmanduBranch = await prisma.branch.upsert({
    where: { slug: "putalisadak-kathmandu" },
    update: {},
    create: {
      name: "Chapter One — Putalisadak Campus",
      slug: "putalisadak-kathmandu",
      address: "Putalisadak Chowk, Opposite Shankar Dev Campus Road, Kathmandu 44600, Nepal",
      city: "Kathmandu",
      phone: "+977 01-4438291",
      whatsappNumber: "9779800000001",
      email: "admissions@chapterone.edu.np",
      googleMapsEmbedUrl:
        "https://maps.google.com/maps?q=Putalisadak,Kathmandu,Nepal&t=&z=15&ie=UTF8&iwloc=&output=embed",
      googleMapsPlaceUrl: "https://maps.google.com/?q=Putalisadak+Kathmandu+Nepal",
      openingHours: "Open 24/7 (Study Sanctuary) • Desk 6:00 AM – 8:00 PM",
      isPrimary: true,
      isActive: true,
    },
  });

  // Site Settings & AI Layout Config
  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      brandName: "Chapter One",
      tagline: "Self-Study Sanctuary • Hybrid Coaching",
      heroHeadline: "Silent Desks & Focused Coaching in One Sanctuary.",
      heroSubheadline:
        "Assigned 24/7 study seats, online & offline tuition with protected video playback, plus free YouTube notes & exam updates.",
      heroImageUrl:
        "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=1200&auto=format&fit=crop&q=80",
      admissionsWhatsapp: "9779800000001",
      admissionsPhone: "+977 980-0000001",
      supportEmail: "admissions@chapterone.edu.np",
      footerBio:
        "Chapter One provides quiet shift-based reading desks, hybrid tuition, and curated study notes in Kathmandu.",
      currencyCode: "NPR",
      currencySymbol: "Rs.",
      activeThemePreset: "OXFORD_SANCTUARY",
      aiDesignConfigJson: JSON.stringify({
        preset: "OXFORD_SANCTUARY",
        density: "compact",
        sectionOrder: [
          "HERO",
          "SERVICES",
          "STUDY_MATRIX",
          "BLOGS",
          "YOUTUBE",
          "SOCIAL_SHOWCASE",
          "EXAMS",
          "TESTIMONIALS",
          "MAP_INQUIRY",
        ],
        autoGalleryAdaptation: true,
        accentColor: "#B8863B",
        contrastVerified: true,
      }),
      seoTitle: "Chapter One Nepal | Self-Study Space, Coaching & Notes",
      seoDescription:
        "Quiet self-study reading desks, online & offline coaching videos, and free Lok Sewa, CEE & IOE notes in Kathmandu.",
    },
  });

  // Splash Notice & Offers
  await prisma.splashOffer.createMany({
    data: [
      {
        title: "2083 Entrance & Lok Sewa Study Pass + Coaching Offer",
        subtitle:
          "Save 20% on 24/7 Study Seat subscriptions paired with Hybrid Tuition enrollment.",
        badgeText: "NEW INTAKE NOTICE",
        bannerImageUrl:
          "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=900&auto=format&fit=crop&q=80",
        ctaLabel: "Inquire on WhatsApp",
        ctaUrl: "/offers",
        whatsappPrefillText:
          "Namaste Chapter One! I want details about the Study Seat + Coaching Intake Offer.",
        type: "SPLASH_MODAL",
        targetPages: JSON.stringify(["/"]),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        showOncePerSession: true,
        priority: 10,
        isActive: true,
      },
      {
        title: "Free CEE, IOE & Lok Sewa Notes Updated on YouTube & Resources",
        subtitle: "Watch marathon sessions & view handwritten PDF notes inside the portal.",
        badgeText: "NOTICE",
        ctaLabel: "Open Notes",
        ctaUrl: "/resources",
        type: "TOP_TICKER",
        targetPages: JSON.stringify(["*"]),
        priority: 5,
        isActive: true,
      },
      {
        title: "Morning & Night Shift Reading Desk Early-Bird Discount",
        subtitle: "Flat Rs. 300/month off on 3-month reading sanctuary passes.",
        badgeText: "STUDY OFFER",
        bannerImageUrl:
          "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=900&auto=format&fit=crop&q=80",
        ctaLabel: "Inquire via WhatsApp",
        ctaUrl: "/study-space",
        whatsappPrefillText:
          "Namaste Chapter One! I want details about the Morning & Night Shift Reading Desk offer.",
        type: "OFFER_CARD",
        targetPages: JSON.stringify(["/offers"]),
        expiresAt: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
        priority: 8,
        isActive: true,
      },
    ],
  });

  // Dynamic Services (Self Study, Coaching, Notes/Mentorship)
  const studyService = await prisma.service.create({
    data: {
      slug: "silent-self-study-sanctuary",
      title: "24/7 Silent Self-Study Sanctuary",
      category: "STUDY_SPACE",
      shortSummary:
        "Assigned study desks across 4 flexible shifts with ergonomic seating, power sockets, lockers, and dual fiber Wi-Fi.",
      fullDescription:
        "Built for Lok Sewa, CEE, IOE, and CA aspirants who need quiet concentration. Choose Morning, Afternoon, Night, or 24/7 dedicated seating with biometric entry.",
      priceLabel: "From Rs. 1,800",
      billingCycle: "Monthly",
      featuresJson: JSON.stringify([
        "Morning, Afternoon, Night & 24/7 Shifts",
        "Ergonomic chairs & individual reading lamps",
        "Personal keypad lockers & power sockets",
        "Dual-ISP Wi-Fi & inverter power backup",
      ]),
      whatsappTemplate:
        "Namaste Chapter One! I want to inquire about reserving a seat in the Study Sanctuary.",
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
        caption: "Main Silent Reading Hall",
        altText: "Quiet reading sanctuary desks at Chapter One",
        isCover: true,
        sortOrder: 0,
      },
      {
        serviceId: studyService.id,
        url: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=900&auto=format&fit=crop&q=80",
        caption: "Partitioned Desks with Warm Lamps",
        altText: "Dedicated study desk with lamp",
        isCover: false,
        sortOrder: 1,
      },
      {
        serviceId: studyService.id,
        url: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=900&auto=format&fit=crop&q=80",
        caption: "Peer Discussion Lounge",
        altText: "Study lounge area",
        isCover: false,
        sortOrder: 2,
      },
    ],
  });

  const coachingService = await prisma.service.create({
    data: {
      slug: "hybrid-tuition-and-coaching",
      title: "Online & Offline Tuition Classes",
      category: "COACHING",
      shortSummary:
        "Focused classroom & recorded online tuition for Lok Sewa, IOE, and CEE with protected playback & watch-later vault.",
      fullDescription:
        "Attend physical classes at our Putalisadak campus or revise anytime online. All video sessions feature forensic student watermarks, anti-screenshot guardrails, and in-portal offline caching.",
      priceLabel: "From Rs. 3,500",
      billingCycle: "Monthly",
      featuresJson: JSON.stringify([
        "In-person & online recorded masterclasses",
        "Anti-screenshot & dynamic forensic watermarking",
        "Save lectures to watch later inside the website",
        "Handwritten PDF notes & weekly mock drills",
      ]),
      whatsappTemplate:
        "Namaste Chapter One! Please share details on upcoming Coaching Batches.",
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
        caption: "Classroom & Smartboard Lectures",
        altText: "Instructor teaching coaching batch",
        isCover: true,
        sortOrder: 0,
      },
      {
        serviceId: coachingService.id,
        url: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900&auto=format&fit=crop&q=80",
        caption: "Protected Online Revision Portal",
        altText: "Student revising online classes",
        isCover: false,
        sortOrder: 1,
      },
    ],
  });

  const mentorshipService = await prisma.service.create({
    data: {
      slug: "exam-mentorship-and-notes-pass",
      title: "Exam Mentorship, Notes & Mock Series",
      category: "MENTORSHIP",
      shortSummary:
        "Curated handwritten PDF notes, YouTube marathon guides, past-year solved banks, and weekly test evaluations.",
      fullDescription:
        "Designed for self-study aspirants who want structured direction, stamped revision sheets, and personalized mentor feedback on weekly mock exams.",
      priceLabel: "From Rs. 1,200",
      billingCycle: "Monthly",
      featuresJson: JSON.stringify([
        "Full access to stamped PDF note library",
        "Weekly OMR & subjective answer evaluation",
        "1-on-1 faculty doubt clearing sessions",
        "Lok Sewa, CEE & IOE exam radar alerts",
      ]),
      whatsappTemplate:
        "Namaste Chapter One! I want to inquire about Exam Mentorship & Mock Tests.",
      layoutStyle: "AUTO_AI",
      isFeatured: true,
      displayOrder: 3,
    },
  });

  await prisma.servicePhoto.createMany({
    data: [
      {
        serviceId: mentorshipService.id,
        url: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=1000&auto=format&fit=crop&q=80",
        caption: "Printed & Digital Revision Compendiums",
        altText: "Academic study notes and books",
        isCover: true,
        sortOrder: 0,
      },
      {
        serviceId: mentorshipService.id,
        url: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=900&auto=format&fit=crop&q=80",
        caption: "Guided Answer-Writing Practice",
        altText: "Student writing exam answers",
        isCover: false,
        sortOrder: 1,
      },
    ],
  });

  // Blogs with Several Photos
  const blog1 = await prisma.blogPost.create({
    data: {
      slug: "how-to-crack-lok-sewa-and-entrance-with-10-hour-deep-work",
      title: "How Top Rankers Structure Deep-Work Study Shifts Without Burnout",
      excerpt:
        "Inside the morning-to-night focus routine used by Chapter One aspirants preparing for Lok Sewa, CEE, and IOE.",
      contentMarkdown:
        "### Why Environment Beats Willpower\n\nPreparing in a noisy room breaks momentum. At Chapter One, scholars use **90-minute focus sprints** inside acoustically dampened reading halls.\n\n### The 3-Block Framework\n- **Morning Shift:** Conceptual reading & tough numericals.\n- **Afternoon Shift:** Tuition class & note consolidation.\n- **Evening Shift:** Past Year Question (PYQ) drills & active recall.",
      category: "Study Strategy",
      tagsJson: JSON.stringify(["Lok Sewa", "Deep Work", "CEE", "IOE"]),
      readingMinutes: 5,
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
        altText: "Student writing exam notes",
        isCover: true,
        sortOrder: 0,
      },
      {
        blogId: blog1.id,
        url: "https://images.unsplash.com/photo-1513258496099-48168024aec0?w=900&auto=format&fit=crop&q=80",
        caption: "Focused digital mock test review",
        altText: "Student studying on laptop",
        isCover: false,
        sortOrder: 1,
      },
      {
        blogId: blog1.id,
        url: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=900&auto=format&fit=crop&q=80",
        caption: "Structured textbook & PYQ library",
        altText: "Academic textbooks",
        isCover: false,
        sortOrder: 2,
      },
    ],
  });

  const blog2 = await prisma.blogPost.create({
    data: {
      slug: "inside-chapter-one-putalisadak-campus-photo-tour",
      title: "Inside Chapter One Putalisadak: A Tour of Our Reading Halls & Studios",
      excerpt:
        "See our soundproof study desks, keypad lockers, and hybrid recording setup in Kathmandu.",
      contentMarkdown:
        "### Built for Serious Scholars\n\nEvery desk is outfitted with glare-free warm lighting, backup power, and high-speed fiber Wi-Fi so your study routine never drops.\n\n### Integrated Notes & Video Library\nPair your physical desk shift with Chapter One's protected lecture archive and free YouTube exam breakdowns.",
      category: "Campus Tour",
      tagsJson: JSON.stringify(["Kathmandu", "Study Room", "Campus Tour"]),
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
        caption: "Collaborative group mentoring lounge",
        altText: "Students studying together",
        isCover: true,
        sortOrder: 0,
      },
      {
        blogId: blog2.id,
        url: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=900&auto=format&fit=crop&q=80",
        caption: "Silent Floor 1 Sanctuary",
        altText: "Silent reading room",
        isCover: false,
        sortOrder: 1,
      },
    ],
  });

  // Social Links & Showcase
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
        label: "Telegram Notes",
        handle: "t.me/ChapterOneNotes",
        url: "https://t.me",
        followerCountText: "35K+ Aspirants",
        isFeaturedInShowcase: true,
        sortOrder: 4,
      },
      {
        platform: "WHATSAPP_CHANNEL",
        label: "WhatsApp Desk",
        handle: "+977 980-0000001",
        url: "https://wa.me/9779800000001",
        followerCountText: "Instant Support",
        isFeaturedInShowcase: true,
        sortOrder: 5,
      },
    ],
  });

  await prisma.socialShowcaseItem.createMany({
    data: [
      {
        platform: "INSTAGRAM",
        title: "5:30 AM Morning Shift Inside Putalisadak",
        postUrl: "https://instagram.com",
        thumbnailUrl:
          "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=700&auto=format&fit=crop&q=80",
        caption: "48 ergonomic desks locked in for Lok Sewa & CEE prep.",
        publishedLabel: "Reel • 48K views",
        sortOrder: 1,
      },
      {
        platform: "YOUTUBE",
        title: "Lok Sewa Constitution Articles Trick (15-Min Marathon)",
        postUrl: "https://youtube.com",
        thumbnailUrl:
          "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=700&auto=format&fit=crop&q=80",
        caption: "Free PDF notes attached inside Chapter One Resources.",
        publishedLabel: "Video • 112K views",
        sortOrder: 2,
      },
      {
        platform: "FACEBOOK",
        title: "2082 IOE & CEE Top 50 Scholars Felicitation",
        postUrl: "https://facebook.com",
        thumbnailUrl:
          "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=700&auto=format&fit=crop&q=80",
        caption: "Celebrating student toppers at Putalisadak Campus.",
        publishedLabel: "Album • 2.4K likes",
        sortOrder: 3,
      },
    ],
  });

  // Study Shifts & 48 Desks
  const shiftData = [
    {
      code: "MORNING",
      name: "Morning Focus",
      timeRange: "06:00 AM – 12:00 PM",
      startHour: 6,
      endHour: 12,
      monthlyPrice: 1800,
      badgeText: "High Energy",
      description: "Quiet morning hours with complimentary hot tea/coffee.",
    },
    {
      code: "EVENING",
      name: "Afternoon Shift",
      timeRange: "12:00 PM – 06:00 PM",
      startHour: 12,
      endHour: 18,
      monthlyPrice: 1900,
      badgeText: "Peak Focus",
      description: "Ideal for college students and post-class revision.",
    },
    {
      code: "NIGHT",
      name: "Night Syndicate",
      timeRange: "06:00 PM – 12:00 AM",
      startHour: 18,
      endHour: 24,
      monthlyPrice: 2000,
      badgeText: "Pin-Drop Silence",
      description: "Warm eye-comfort reading lamps and 24/7 campus security.",
    },
    {
      code: "FULL_DAY_24X7",
      name: "24x7 Dedicated Desk",
      timeRange: "Round-the-Clock (24 Hours)",
      startHour: 0,
      endHour: 24,
      monthlyPrice: 3500,
      badgeText: "Reserved Desk",
      description: "Permanent personal desk with locker & dedicated power socket.",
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

  // Coaching Batches & Recorded Lectures (NO Zoom)
  const b1 = await prisma.coachingBatch.create({
    data: {
      title: "Lok Sewa Kharidar & Nayab Subba Foundation 2083",
      targetExam: "Lok Sewa Aayog (PSC Nepal)",
      instructorName: "Prof. Madhav Pokharel",
      instructorTitle: "Governance Specialist (15+ yrs exp)",
      instructorAvatar:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80",
      mode: "ONLINE_HYBRID",
      nextClassTitle: "Constitution of Nepal 2072 & Federal Governance",
      nextClassTime: "Sun–Fri • 06:30 PM – 08:00 PM",
      nextClassDuration: 90,
      isLiveNow: false,
      totalStudents: 280,
      monthlyFee: 3500,
      thumbnailUrl:
        "https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=600&auto=format&fit=crop&q=80",
      scheduleText: "Sun–Fri • Classroom + Recorded Portal",
    },
  });

  await prisma.enrollment.create({
    data: { userId: studentUser.id, batchId: b1.id, status: "ACTIVE" },
  });

  await prisma.recordedLecture.createMany({
    data: [
      {
        batchId: b1.id,
        title: "Fundamental Rights & Constitutional Remedies (Part 3)",
        subject: "Nepali Polity & Law",
        durationLabel: "1 hr 24 mins",
        recordedDate: "28 Mangsir 2083",
        streamUrl: "demo://constitutional-part-3",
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
        streamUrl: "demo://iq-aptitude",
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
      instructorTitle: "Pulchowk Campus Alum • Physics & Calculus",
      instructorAvatar:
        "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80",
      mode: "OFFLINE_CAMPUS",
      nextClassTitle: "Electrostatics & Gauss Law Multi-Concept Numericals",
      nextClassTime: "Sun–Fri • 07:00 AM – 09:00 AM",
      nextClassDuration: 120,
      isLiveNow: false,
      totalStudents: 215,
      monthlyFee: 4500,
      thumbnailUrl:
        "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=600&auto=format&fit=crop&q=80",
      scheduleText: "Sun–Fri • 07:00 AM – 09:00 AM",
    },
  });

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

  await prisma.examAlert.createMany({
    data: [
      {
        examName: "Lok Sewa Aayog — Nayab Subba",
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
        examName: "MECEE-BL (CEE Medical Entrance)",
        conductingBody: "Medical Education Commission",
        category: "MEDICAL",
        applicationDeadline: "2083 Magh 15",
        admitCardDate: "2083 Falgun 10",
        examDate: "2083 Falgun 22",
        resultDate: "2083 Chaitra 05",
        officialNotificationUrl: "https://mec.gov.np",
        status: "UPCOMING",
      },
      {
        examName: "IOE BE/B.Arch Entrance Exam",
        conductingBody: "Institute of Engineering, TU",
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

  await prisma.youTubeVideo.createMany({
    data: [
      {
        videoCode: "yt-np-1",
        title: "Nepal Current Affairs & Budget 2083/84 Revision",
        thumbnailUrl:
          "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&auto=format&fit=crop&q=80",
        viewsLabel: "118K views",
        publishedText: "4 days ago",
        duration: "32:14",
        category: "Lok Sewa GK",
      },
      {
        videoCode: "yt-np-2",
        title: "Top 50 IOE & CEE Physics Numericals Solved",
        thumbnailUrl:
          "https://images.unsplash.com/photo-1509228468518-180dd4864904?w=600&auto=format&fit=crop&q=80",
        viewsLabel: "76K views",
        publishedText: "1 week ago",
        duration: "58:40",
        category: "Entrance Marathon",
      },
      {
        videoCode: "yt-np-3",
        title: "Constitution of Nepal 2072 Memory Tricks",
        thumbnailUrl:
          "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=600&auto=format&fit=crop&q=80",
        viewsLabel: "194K views",
        publishedText: "2 weeks ago",
        duration: "41:20",
        category: "Governance",
      },
    ],
  });

  await prisma.testimonial.createMany({
    data: [
      {
        studentName: "Prashant Paudel",
        examAndRank: "IOE Pulchowk Rank 24",
        quote:
          "Joining a 24x7 desk at Chapter One Putalisadak transformed my consistency. Zero noise and zero power interruptions.",
        vertical: "STUDY_SPACE",
        rating: 5,
        sortOrder: 1,
      },
      {
        studentName: "Sushmita Adhikari",
        examAndRank: "Lok Sewa Section Officer",
        quote:
          "The YouTube notes combined with Chapter One's recorded revision sessions helped me master the entire Constitution rapidly.",
        vertical: "COACHING",
        rating: 5,
        sortOrder: 2,
      },
      {
        studentName: "Roshan Karki",
        examAndRank: "CEE MBBS Scholarship",
        quote:
          "Having a reserved study seat plus weekly mock evaluations kept me ahead throughout my preparation.",
        vertical: "MENTORSHIP",
        rating: 5,
        sortOrder: 3,
      },
    ],
  });

  await prisma.facultyMember.createMany({
    data: [
      {
        name: "Prof. Madhav Pokharel",
        designation: "Lead Mentor — Lok Sewa & Public Administration",
        bio: "15+ years mentoring civil service aspirants across Nepal.",
        subjects: "Nepali Polity, Governance, Public Management",
        experienceYears: 15,
        avatarUrl:
          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80",
        sortOrder: 1,
      },
      {
        name: "Er. Subash Koirala",
        designation: "Head of Science & Engineering Entrance",
        bio: "IOE Pulchowk alumnus specializing in high-speed problem solving.",
        subjects: "Physics, Applied Calculus, Mechanics",
        experienceYears: 9,
        avatarUrl:
          "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&auto=format&fit=crop&q=80",
        sortOrder: 2,
      },
    ],
  });

  await prisma.faqItem.createMany({
    data: [
      {
        question: "How does seat assignment work in the Chapter One Self-Study Sanctuary?",
        answer:
          "Browse our study shift plans online and inquire on WhatsApp or visit our Putalisadak desk — Chapter One assigns your dedicated study seat directly.",
        category: "STUDY_ROOM",
        sortOrder: 1,
      },
      {
        question: "Can I save online coaching videos to watch later without internet?",
        answer:
          "Yes. Our coaching player lets you save lectures inside the browser app cache for offline revision, while external downloads and screenshots are blocked.",
        category: "DRM_TECH",
        sortOrder: 2,
      },
      {
        question: "How do admissions and inquiries work?",
        answer:
          "Submit your inquiry from any page to save your request and connect directly with our Putalisadak campus desk via WhatsApp.",
        category: "GENERAL",
        sortOrder: 3,
      },
    ],
  });

  await prisma.jobOpening.createMany({
    data: [
      {
        title: "Senior CEE Biology / Chemistry Faculty",
        department: "Academic Coaching",
        location: "Putalisadak, Kathmandu",
        employmentType: "Full-time",
        description:
          "Conduct classroom & recorded sessions, author notes PDFs, and mentor entrance aspirants.",
      },
      {
        title: "Evening Study Sanctuary Operations Coordinator",
        department: "Campus Operations",
        location: "Putalisadak, Kathmandu",
        employmentType: "Full-time",
        description:
          "Maintain reading hall silence discipline, biometric desk pass check-ins, and student assistance.",
      },
    ],
  });

  await prisma.legalPage.createMany({
    data: [
      {
        slug: "privacy-policy",
        title: "Privacy Policy & Data Protection",
        contentMarkdown:
          "### Data Usage\nChapter One collects your name, phone number, and email strictly for study seat allotment, coaching access, and forensic anti-piracy watermarking.",
      },
      {
        slug: "terms",
        title: "Terms of Service & Academic Code",
        contentMarkdown:
          "### Campus Conduct\nSilence must be maintained inside reading zones at all times. Attempting to record, screenshot, or redistribute protected lectures is strictly prohibited.",
      },
    ],
  });

  await prisma.inquiry.create({
    data: {
      studentName: "Rabin Basnet",
      phone: "+9779849001122",
      email: "rabin@example.com",
      branchId: kathmanduBranch.id,
      vertical: "STUDY_SPACE",
      targetExam: "Lok Sewa Nayab Subba",
      preferredMode: "Morning Focus Shift",
      message: "Looking for a Morning Shift desk starting this Sunday.",
      sourcePage: "/inquiry",
      whatsappSent: true,
      status: "NEW",
    },
  });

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
