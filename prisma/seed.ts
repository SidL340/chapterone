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

  console.log("Seeding Chapter One (Satdobato, Lalitpur) database...");

  const adminPasswordHash = await bcrypt.hash("Admin@ChapterOne2026", 10);
  const studentPasswordHash = await bcrypt.hash("Student@2026", 10);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@chapterone.edu.np" },
    update: {},
    create: {
      name: "Chapter One Desk Admin",
      email: "admin@chapterone.edu.np",
      phone: "+9779765012316",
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
      name: "Chapter One Science Faculty",
      email: "faculty@chapterone.edu.np",
      phone: "+9779705012312",
      passwordHash: adminPasswordHash,
      role: "FACULTY",
      kycStatus: "VERIFIED",
    },
  });

  // Primary Branch (Satdobato, Lalitpur — Behind Sapana Ko Ghar)
  const satdobatoBranch = await prisma.branch.upsert({
    where: { slug: "satdobato-lalitpur" },
    update: {},
    create: {
      name: "Chapter One — Study Room (Satdobato)",
      slug: "satdobato-lalitpur",
      address:
        "Satdobato (Behind Sapana Ko Ghar, <50m from Main Road), Lalitpur 44700, Nepal",
      city: "Lalitpur",
      phone: "01-5417111 | 9765012316 | 9705012312",
      whatsappNumber: "9779765012316",
      email: "admissions@chapterone.edu.np",
      googleMapsEmbedUrl:
        "https://maps.google.com/maps?q=27.6580631,85.3242335&z=17&output=embed",
      googleMapsPlaceUrl:
        "https://www.google.com/maps/place/Chapter+One+-+Study+Room/@27.6580631,85.3242335,17z",
      openingHours: "Open Daily 7:00 AM – 10:00 PM",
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
      tagline: "Every Great Journey Begins with Chapter One",
      logoUrl: "/images/satdobato/logo.png",
      heroHeadline: "Focused Study Cubicles & Tuition in Satdobato.",
      heroSubheadline:
        "Peaceful, distraction-free Fan & AC reading rooms, personal lockers, reference books, and Class 6–Bachelor + Entrance tuition behind Sapana Ko Ghar.",
      heroImageUrl: "/images/satdobato/study-cubicles.jpg",
      admissionsWhatsapp: "9779765012316",
      admissionsPhone: "01-5417111 / +977 9765012316",
      supportEmail: "admissions@chapterone.edu.np",
      footerBio:
        "Chapter One Study Room & Tuition Centre provides individual birch study cubicles, lockers, reference library, and School/+2/Entrance tuition in Satdobato, Lalitpur.",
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
          "COACHING",
          "BLOGS",
          "YOUTUBE",
          "SOCIAL_SHOWCASE",
          "MAP_INQUIRY",
        ],
        autoGalleryAdaptation: true,
        accentColor: "#C9922B",
        contrastVerified: true,
      }),
      seoTitle: "Chapter One Satdobato | Study Room & Tuition Centre, Lalitpur",
      seoDescription:
        "Individual Fan & AC study cubicles, personal lockers, reference books, and School/+2/Loksewa/IOE/Medical tuition behind Sapana Ko Ghar, Satdobato. Daily 7 AM – 10 PM.",
    },
  });

  // Splash Notice & Offers (Matches Real Chapter One Banner & Brochure)
  await prisma.splashOffer.createMany({
    data: [
      {
        title: "Festive Offer: 20% Off on All Study Room Packages",
        subtitle:
          "Save 20% on Fan Room (Reg. Rs. 3,000) & AC Room (Reg. Rs. 4,500) individual study cubicles in Satdobato.",
        badgeText: "20% OFF OFFER",
        bannerImageUrl: "/images/satdobato/banner-hero.png",
        ctaLabel: "Inquire on WhatsApp",
        ctaUrl: "/offers",
        whatsappPrefillText:
          "Namaste Chapter One Satdobato! I want details about the 20% Festive Offer on Study Room packages.",
        type: "SPLASH_MODAL",
        targetPages: JSON.stringify(["/"]),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        showOncePerSession: true,
        priority: 10,
        isActive: true,
      },
      {
        title:
          "Satdobato Campus Open Daily 7:00 AM – 10:00 PM • 5.0★ Google Rating • 20% Festive Offer Active",
        subtitle:
          "Call 01-5417111 / 9765012316 or view study plans and free study tips.",
        badgeText: "NOTICE",
        ctaLabel: "Study Plans",
        ctaUrl: "/study-space",
        type: "TOP_TICKER",
        targetPages: JSON.stringify(["*"]),
        priority: 5,
        isActive: true,
      },
      {
        title: "Fan Room (Rs. 3,000) & AC Room (Rs. 4,500) • Walk-Ins Welcome",
        subtitle:
          "Spacious curved birch cubicles, personal lockers, reference library, kitchen facility & parking behind Sapana Ko Ghar.",
        badgeText: "STUDY PACKAGE",
        bannerImageUrl: "/images/satdobato/brochure.jpg",
        ctaLabel: "Inquire via WhatsApp",
        ctaUrl: "/study-space",
        whatsappPrefillText:
          "Namaste Chapter One Satdobato! Please share details for Fan Room / AC Room packages.",
        type: "OFFER_CARD",
        targetPages: JSON.stringify(["/offers"]),
        expiresAt: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
        priority: 8,
        isActive: true,
      },
    ],
  });

  // Dynamic Services Using Real Satdobato Building, Cubicle & Promo Photos
  const studyService = await prisma.service.create({
    data: {
      slug: "fan-and-ac-study-cubicles",
      title: "Individual Study Room (Fan & AC Zones)",
      category: "STUDY_SPACE",
      shortSummary:
        "Peaceful curved wood cubicles with power points, warm lighting, lockers, reference books, Wi-Fi, kitchen & parking.",
      fullDescription:
        "Built for students who are serious about their dreams behind Sapana Ko Ghar, Satdobato (<50m from main road). Open daily from 7:00 AM to 10:00 PM with dedicated Fan Zone (Rs. 3,000/mo) and AC Zone (Rs. 4,500/mo) study halls, 24/7 CCTV monitoring, and hygienic washrooms.",
      priceLabel: "Rs. 3,000 / Rs. 4,500",
      billingCycle: "Monthly",
      featuresJson: JSON.stringify([
        "Fan Room (Rs. 3,000/mo) & AC Room (Rs. 4,500/mo)",
        "Curved wood cubicles, charging points & bright lighting",
        "Personal lockers, reference books & high-speed Wi-Fi",
        "24/7 CCTV security, clean washroom, parking & kitchen",
      ]),
      whatsappTemplate:
        "Namaste Chapter One Satdobato! I want to inquire about the Fan / AC Study Room package.",
      layoutStyle: "AUTO_AI",
      isFeatured: true,
      displayOrder: 1,
    },
  });

  await prisma.servicePhoto.createMany({
    data: [
      {
        serviceId: studyService.id,
        url: "/images/satdobato/study-cubicles.jpg",
        caption: "AC & Fan Study Cubicles with Warm Under-Shelf Lighting",
        altText: "Individual curved study cubicles at Chapter One Satdobato",
        isCover: true,
        sortOrder: 0,
      },
      {
        serviceId: studyService.id,
        url: "/images/satdobato/interior-bookshelves.jpg",
        caption: "Reference Library Shelves Inside Study Hall",
        altText: "Bookshelves on forest-green striped wall at Chapter One",
        isCover: false,
        sortOrder: 1,
      },
      {
        serviceId: studyService.id,
        url: "/images/satdobato/entrance-signage.jpg",
        caption: "Main Entrance Door Signage (01-5417111 • 9765012316)",
        altText: "Chapter One Study Room and Tuition Center entrance",
        isCover: false,
        sortOrder: 2,
      },
      {
        serviceId: studyService.id,
        url: "/images/satdobato/building-exterior.jpg",
        caption: "Satdobato Building Exterior (Behind Sapana Ko Ghar)",
        altText: "Chapter One building exterior in Satdobato Lalitpur",
        isCover: false,
        sortOrder: 3,
      },
      {
        serviceId: studyService.id,
        url: "/images/satdobato/interior-corridor.jpg",
        caption: "Acoustic Interior Corridor",
        altText: "Clean study hall corridor at Chapter One Satdobato",
        isCover: false,
        sortOrder: 4,
      },
      {
        serviceId: studyService.id,
        url: "/images/satdobato/brochure.jpg",
        caption: "Official 3-Panel Package & Amenities Brochure",
        altText: "Chapter One Study Room brochure",
        isCover: false,
        sortOrder: 5,
      },
    ],
  });

  const tuitionService = await prisma.service.create({
    data: {
      slug: "school-plus2-and-bachelor-tuition",
      title: "School, +2 Science/Mgmt & Bachelor Tuition",
      category: "COACHING",
      shortSummary:
        "Clear, subject-focused tuition from Class 6 to Bachelor all subjects, SEE, and +2 Science/Management (NEB Physics & Math).",
      fullDescription:
        "At Chapter One Tuition Centre in Satdobato, experienced educators make learning easier through clear explanations, concept building, and exam-focused preparation across school levels (Class 6 to SEE), +2 Science & Management (NEB Mathematics and Physics), and Bachelor subjects, supported by our protected revision lecture vault.",
      priceLabel: "From Rs. 3,000",
      billingCycle: "Monthly",
      featuresJson: JSON.stringify([
        "Tuition from Class 6 to Bachelor (All Subjects)",
        "+2 Science & Management • NEB Physics & Mathematics",
        "Concept clarity, regular tests & personal guidance",
        "Protected revision video player & PDF study notes",
      ]),
      whatsappTemplate:
        "Namaste Chapter One Satdobato! Please share timings & details for Tuition Classes.",
      layoutStyle: "AUTO_AI",
      isFeatured: true,
      displayOrder: 2,
    },
  });

  await prisma.servicePhoto.createMany({
    data: [
      {
        serviceId: tuitionService.id,
        url: "/images/satdobato/banner-hero.png",
        caption: "Study Space & Tuition Centre — Focus, Learn, Grow",
        altText: "Chapter One Satdobato tuition centre banner",
        isCover: true,
        sortOrder: 0,
      },
      {
        serviceId: tuitionService.id,
        url: "/images/satdobato/study-cubicles.jpg",
        caption: "Bright AC Tuition & Focused Revision Hall with Whiteboard",
        altText: "AC classroom whiteboard and cubicles",
        isCover: false,
        sortOrder: 1,
      },
    ],
  });

  const entranceService = await prisma.service.create({
    data: {
      slug: "competitive-and-entrance-preparation",
      title: "Competitive & Entrance Prep Hub",
      category: "MENTORSHIP",
      shortSummary:
        "Dedicated environment & guidance tailored for Loksewa, IOE Engineering, Medical (CEE), CA & University learners.",
      fullDescription:
        "Ideal for Loksewa preparation, IOE engineering entrance, Medical (CEE) entrance, CA Foundation & Intermediate, +2 boards, and university students seeking distraction-free self-study paired with structured notes, exam timelines, and reference textbooks.",
      priceLabel: "From Rs. 2,250",
      billingCycle: "Monthly",
      featuresJson: JSON.stringify([
        "Loksewa, IOE Engineering & Medical (CEE) Prep",
        "CA Foundation & Intermediate focused study zone",
        "Reference textbooks, formula sheets & PYQ guides",
        "Quiet long-hour atmosphere (7:00 AM – 10:00 PM)",
      ]),
      whatsappTemplate:
        "Namaste Chapter One Satdobato! I want to inquire about Entrance / Loksewa / CA study space & support.",
      layoutStyle: "AUTO_AI",
      isFeatured: true,
      displayOrder: 3,
    },
  });

  await prisma.servicePhoto.createMany({
    data: [
      {
        serviceId: entranceService.id,
        url: "/images/satdobato/brochure.jpg",
        caption: "Entrance & Serious Learners Packages Overview",
        altText: "Chapter One entrance preparation brochure",
        isCover: true,
        sortOrder: 0,
      },
      {
        serviceId: entranceService.id,
        url: "/images/satdobato/building-window-sign.jpg",
        caption: "Satdobato Campus Exterior Window Banner",
        altText: "Chapter One exterior signboard on Satdobato building",
        isCover: false,
        sortOrder: 1,
      },
    ],
  });

  // Blogs Matching Real Articles on chapteronestudyroom.blogspot.com + Real Campus Photos
  const blog1 = await prisma.blogPost.create({
    data: {
      slug: "how-to-concentrate-on-studies-students-nepal",
      title: "How to Concentrate on Studies: 10 Practical Tips for Students in Nepal",
      excerpt:
        "Actionable focus techniques for SEE, +2 NEB, IOE, Medical, and Loksewa students to eliminate distractions and build deep study habits.",
      contentMarkdown:
        "### Why Environment Drives Deep Focus\n\nStaying focused at home can be hard when surrounded by phones and noise. Stepping into a dedicated reading cubicle trains your brain to enter study mode immediately.\n\n### Practical Habits Used at Chapter One Satdobato\n- **Dedicated Study Cubicle:** Keep phones away and work inside distraction-free individual partitions.\n- **90-Minute Focus Blocks:** Pair active note-taking with short breaks in our pantry area.\n- **Consistent Daily Schedule:** Make use of our daily **7:00 AM – 10:00 PM** study hours.",
      category: "Study Tips",
      tagsJson: JSON.stringify(["Concentrate", "Nepal Students", "Satdobato"]),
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
        url: "/images/satdobato/blog-concentrate.png",
        caption: "10 Practical Concentration Tips for Nepali Students",
        altText: "How to Concentrate on Studies banner",
        isCover: true,
        sortOrder: 0,
      },
      {
        blogId: blog1.id,
        url: "/images/satdobato/study-cubicles.jpg",
        caption: "Quiet individual cubicles at Chapter One Satdobato",
        altText: "Study cubicles inside Chapter One",
        isCover: false,
        sortOrder: 1,
      },
    ],
  });

  const blog2 = await prisma.blogPost.create({
    data: {
      slug: "how-to-make-study-routine-students-nepal",
      title: "How to Make a Study Routine That Actually Works for Students in Nepal",
      excerpt:
        "Build a sustainable daily routine balancing school or college hours, tuition classes, and focused self-study time.",
      contentMarkdown:
        "### Structure Beats Last-Minute Cramming\n\nWhether you are preparing for **+2 NEB Physics & Math**, **CEE**, **IOE**, **CA**, or **Loksewa**, a realistic daily timetable beats erratic 14-hour cramming.\n\n### Sample Routine Inside Chapter One\n- **Morning (7 AM – 12 PM):** Toughest concept study & problem solving.\n- **Midday / Afternoon:** Subject tuition & classroom doubts.\n- **Evening (4 PM – 10 PM):** Revision, mock questions & locker storage before heading home.",
      category: "Study Routine",
      tagsJson: JSON.stringify(["Routine", "NEB", "Entrance Prep"]),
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
        url: "/images/satdobato/blog-routine.png",
        caption: "How to Build a Sustainable Daily Study Routine",
        altText: "Study routine guide for students in Nepal",
        isCover: true,
        sortOrder: 0,
      },
      {
        blogId: blog2.id,
        url: "/images/satdobato/interior-bookshelves.jpg",
        caption: "On-site wall reference library for daily revision",
        altText: "Chapter One reference bookshelves",
        isCover: false,
        sortOrder: 1,
      },
    ],
  });

  const blog3 = await prisma.blogPost.create({
    data: {
      slug: "inside-chapter-one-satdobato-building-and-study-halls",
      title: "Inside Chapter One Satdobato: Building Tour, Cubicles & Study Tips",
      excerpt:
        "Take a photo walk inside our olive-green Satdobato campus behind Sapana Ko Ghar — Fan & AC cubicles, lockers, corridor, and entrance landmarks.",
      contentMarkdown:
        "### Easy to Find Behind Sapana Ko Ghar\n\nLocated less than 50 meters from the main Satdobato road, look for the multi-story olive-green building and our midnight-navy & gold **CHAPTER ONE — STUDY ROOM & TUITION CENTER** signage.\n\n### Highlights Inside\n- **Forest-Green & White Interior:** Calming acoustics and clean tiled reading zones.\n- **Fan & AC Packages:** Transparent Rs. 3,000 (Fan) and Rs. 4,500 (AC) plans with lockers, kitchen, and parking.",
      category: "Campus Tour",
      tagsJson: JSON.stringify(["Satdobato", "Lalitpur", "Campus Tour"]),
      readingMinutes: 4,
      galleryLayout: "AUTO_AI",
      status: "PUBLISHED",
      authorId: adminUser.id,
    },
  });

  await prisma.blogPhoto.createMany({
    data: [
      {
        blogId: blog3.id,
        url: "/images/satdobato/building-exterior.jpg",
        caption: "Campus Building Exterior behind Sapana Ko Ghar, Satdobato",
        altText: "Chapter One Satdobato building",
        isCover: true,
        sortOrder: 0,
      },
      {
        blogId: blog3.id,
        url: "/images/satdobato/entrance-signage.jpg",
        caption: "Entrance Gate Signage & Glass Doors",
        altText: "Chapter One entrance signboard",
        isCover: false,
        sortOrder: 1,
      },
      {
        blogId: blog3.id,
        url: "/images/satdobato/interior-corridor.jpg",
        caption: "Signature Green & White Striped Study Hallway",
        altText: "Chapter One hallway inside campus",
        isCover: false,
        sortOrder: 2,
      },
      {
        blogId: blog3.id,
        url: "/images/satdobato/blog-study-tips.png",
        caption: "10 Effective Study Tips Poster",
        altText: "Effective study tips graphic",
        isCover: false,
        sortOrder: 3,
      },
    ],
  });

  // Real Official Social Links & Showcase (@study.chapterone)
  await prisma.socialLink.createMany({
    data: [
      {
        platform: "FACEBOOK",
        label: "Facebook Page",
        handle: "@study.chapterone",
        url: "https://www.facebook.com/study.chapterone",
        followerCountText: "Chapter One - Study Room",
        isFeaturedInShowcase: true,
        sortOrder: 1,
      },
      {
        platform: "INSTAGRAM",
        label: "Instagram",
        handle: "@study.chapterone",
        url: "https://www.instagram.com/study.chapterone",
        followerCountText: "Campus Highlights",
        isFeaturedInShowcase: true,
        sortOrder: 2,
      },
      {
        platform: "TIKTOK",
        label: "TikTok",
        handle: "@study.chapterone",
        url: "https://www.tiktok.com/@study.chapterone",
        followerCountText: "Daily Study Clips",
        isFeaturedInShowcase: true,
        sortOrder: 3,
      },
      {
        platform: "YOUTUBE",
        label: "Google 5.0★ Reviews",
        handle: "14 Five-Star Reviews",
        url: "https://share.google/ExZLFi6WiaVMDP9tr",
        followerCountText: "5.0 ★ Verified",
        isFeaturedInShowcase: true,
        sortOrder: 4,
      },
      {
        platform: "WHATSAPP_CHANNEL",
        label: "WhatsApp Admissions",
        handle: "01-5417111 • 9765012316",
        url: "https://wa.me/9779765012316",
        followerCountText: "Direct Campus Desk",
        isFeaturedInShowcase: true,
        sortOrder: 5,
      },
    ],
  });

  await prisma.socialShowcaseItem.createMany({
    data: [
      {
        platform: "FACEBOOK",
        title: "Welcome Inside Chapter One Satdobato (Behind Sapana Ko Ghar)",
        postUrl: "https://www.facebook.com/study.chapterone",
        thumbnailUrl: "/images/satdobato/entrance-signage.jpg",
        caption: "Open daily 7:00 AM – 10:00 PM • Call 01-5417111 / 9765012316.",
        publishedLabel: "@study.chapterone • Campus Tour",
        sortOrder: 1,
      },
      {
        platform: "INSTAGRAM",
        title: "Curved Birch Cubicles & Peaceful Study Environment",
        postUrl: "https://www.instagram.com/study.chapterone",
        thumbnailUrl: "/images/satdobato/study-cubicles.jpg",
        caption: "Dedicated Fan & AC zones built for serious learners.",
        publishedLabel: "Reel • Satdobato Hall",
        sortOrder: 2,
      },
      {
        platform: "FACEBOOK",
        title: "Festive 20% Off — Fan Room & AC Room Packages",
        postUrl: "https://chapteronestudyroom.blogspot.com/",
        thumbnailUrl: "/images/satdobato/banner-hero.png",
        caption: "Individual spaces, lockers, reference books, parking & kitchen.",
        publishedLabel: "Official Offer Banner",
        sortOrder: 3,
      },
    ],
  });

  // Study Packages & Daily Shifts (Matching Real Brochure & Campus Hours 7 AM - 10 PM)
  const shiftData = [
    {
      code: "MORNING",
      name: "Morning / Half-Day",
      timeRange: "07:00 AM – 02:30 PM",
      startHour: 7,
      endHour: 14,
      monthlyPrice: 2250,
      badgeText: "Promo Plan",
      description:
        "Quiet daytime study cubicle with charging socket, Wi-Fi, reference library & locker access.",
    },
    {
      code: "EVENING",
      name: "Afternoon / Evening",
      timeRange: "02:30 PM – 10:00 PM",
      startHour: 14,
      endHour: 22,
      monthlyPrice: 2250,
      badgeText: "After College",
      description:
        "Ideal post-college & evening session under warm under-shelf desk lighting until 10:00 PM.",
    },
    {
      code: "NIGHT",
      name: "Fan Room Full Day",
      timeRange: "07:00 AM – 10:00 PM",
      startHour: 7,
      endHour: 22,
      monthlyPrice: 3000,
      badgeText: "Fan Zone Reg.",
      description:
        "Regular Rs. 3,000 package — full-day individual cubicle in Fan Zone (20% festive offer eligible).",
    },
    {
      code: "FULL_DAY_24X7",
      name: "AC Room Full Day",
      timeRange: "07:00 AM – 10:00 PM",
      startHour: 7,
      endHour: 22,
      monthlyPrice: 4500,
      badgeText: "AC Zone Reg.",
      description:
        "Regular Rs. 4,500 package — climate-controlled AC hall with birch cubicle, locker & kitchen access.",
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
      let tier = "STANDARD";
      if (isWindow) tier = "WINDOW_VIEW";
      else if (isLocker) tier = "LOCKER_ATTACHED";

      const seat = await prisma.studySeat.create({
        data: {
          branchId: satdobatoBranch.id,
          seatNumber: `${rows[r]}${col}`,
          floor: 1,
          row: rows[r],
          col,
          tier,
          hasPowerSocket: true,
          hasReadingLamp: true,
          hasErgoChair: true,
        },
      });

      // Sample campus-assigned desk for the seeded demo student
      if (rows[r] === "A" && col === 3) {
        await prisma.seatBooking.create({
          data: {
            userId: studentUser.id,
            seatId: seat.id,
            shiftId: shiftMap["FULL_DAY_24X7"],
            startDate: new Date(),
            endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            monthlyAmount: 4500,
            qrTokenSecret: `CH1-SAT-${seat.seatNumber}-AC`,
          },
        });
      }
    }
  }

  // Coaching Batches & Protected Recorded Lectures (School, +2 Science/Mgmt, Entrance)
  const b1 = await prisma.coachingBatch.create({
    data: {
      title: "+2 Science & Management Tuition (NEB Physics & Mathematics)",
      targetExam: "+2 NEB / Grade 11 & 12",
      instructorName: "Chapter One Senior Faculty",
      instructorTitle: "NEB Concept & Numerical Specialists",
      instructorAvatar: "/images/satdobato/logo.png",
      mode: "OFFLINE_CAMPUS",
      nextClassTitle: "NEB Calculus, Mechanics & Electrostatics Revision",
      nextClassTime: "Daily Batches • Morning & Afternoon",
      nextClassDuration: 90,
      isLiveNow: false,
      totalStudents: 85,
      monthlyFee: 3500,
      thumbnailUrl: "/images/satdobato/banner-hero.png",
      scheduleText: "Satdobato Classroom + Revision Vault",
    },
  });

  await prisma.enrollment.create({
    data: { userId: studentUser.id, batchId: b1.id, status: "ACTIVE" },
  });

  await prisma.recordedLecture.createMany({
    data: [
      {
        batchId: b1.id,
        title: "NEB Physics: Gauss Law & Electrostatic Numericals Drill",
        subject: "+2 Physics",
        durationLabel: "1 hr 15 mins",
        recordedDate: "Satdobato Hall Session",
        streamUrl: "demo://neb-physics-gauss",
        allowOfflineSave: true,
        hasNotesAttached: true,
        notesTitle: "NEB_Physics_Formula_Sheet.pdf",
      },
      {
        batchId: b1.id,
        title: "NEB Mathematics & IQ: Fast Integral & Entrance Shortcuts",
        subject: "+2 / Entrance Math",
        durationLabel: "1 hr 05 mins",
        recordedDate: "Satdobato Hall Session",
        streamUrl: "demo://neb-math-shortcuts",
        allowOfflineSave: true,
        hasNotesAttached: true,
        notesTitle: "NEB_Calculus_Revision_Notes.pdf",
      },
    ],
  });

  await prisma.coachingBatch.create({
    data: {
      title: "School (Class 6–10 SEE) & Entrance Study Hub (Loksewa / IOE / Medical / CA)",
      targetExam: "Class 6–Bachelor & Competitive Prep",
      instructorName: "Chapter One Academic Team",
      instructorTitle: "All Subjects Tuition & Competitive Mentors",
      instructorAvatar: "/images/satdobato/logo.png",
      mode: "ONLINE_HYBRID",
      nextClassTitle: "Board & Competitive Strategy + Concept Building",
      nextClassTime: "Sun–Fri • Flexible School & College Slots",
      nextClassDuration: 90,
      isLiveNow: false,
      totalStudents: 110,
      monthlyFee: 3000,
      thumbnailUrl: "/images/satdobato/study-cubicles.jpg",
      scheduleText: "Satdobato Campus • 7:00 AM – 10:00 PM",
    },
  });

  await prisma.noteResource.createMany({
    data: [
      {
        title: "NEB +2 Physics & Mathematics High-Yield Formula Handbook",
        exam: "+2 NEB / IOE / CEE",
        subject: "Physics & Math",
        type: "FORMULA_SHEET",
        pagesCount: 28,
        fileSize: "2.4 MB",
        isFree: true,
        downloadCount: 1840,
        youtubeVideoId: "yt-ch1-1",
      },
      {
        title: "How to Concentrate & Build a Study Routine (Chapter One Guide)",
        exam: "SEE / +2 / Entrance",
        subject: "Study Strategy",
        type: "HANDWRITTEN_NOTES",
        pagesCount: 16,
        fileSize: "1.8 MB",
        isFree: true,
        downloadCount: 2410,
        youtubeVideoId: "yt-ch1-2",
      },
      {
        title: "Loksewa, IOE & CA Rapid Practice Question Bank",
        exam: "Loksewa / IOE / CA",
        subject: "Aptitude & Core",
        type: "PYQ_SOLUTION",
        pagesCount: 64,
        fileSize: "6.1 MB",
        isFree: true,
        downloadCount: 1320,
      },
    ],
  });

  await prisma.examAlert.createMany({
    data: [
      {
        examName: "NEB +2 Final Board Examination",
        conductingBody: "National Examination Board (NEB)",
        category: "+2 BOARD",
        applicationDeadline: "Campus Desk Support",
        admitCardDate: "Baishakh",
        examDate: "Baishakh / Jestha",
        resultDate: "Shrawan",
        officialNotificationUrl: "https://neb.gov.np",
        status: "UPCOMING",
      },
      {
        examName: "IOE & CEE Entrance Preparation",
        conductingBody: "TU IOE / Medical Education Commission",
        category: "ENTRANCE",
        applicationDeadline: "Ongoing Study Batches",
        admitCardDate: "Per Official Notice",
        examDate: "2083 Intake",
        resultDate: "Merit List",
        officialNotificationUrl: "https://entrance.ioe.edu.np",
        status: "REGISTRATION_OPEN",
      },
      {
        examName: "Lok Sewa & CA Foundation Cycles",
        conductingBody: "PSC Nepal / ICAN",
        category: "COMPETITIVE",
        applicationDeadline: "Year-Round Seats",
        admitCardDate: "Scheduled",
        examDate: "Monthly Mock Cycles",
        resultDate: "Per Notice",
        officialNotificationUrl: "https://psc.gov.np",
        status: "UPCOMING",
      },
    ],
  });

  await prisma.youTubeVideo.createMany({
    data: [
      {
        videoCode: "yt-ch1-1",
        title: "Inside Chapter One Satdobato: Study Cubicles & Amenities",
        thumbnailUrl: "/images/satdobato/study-cubicles.jpg",
        viewsLabel: "Featured Campus",
        publishedText: "Satdobato, Lalitpur",
        duration: "02:30",
        category: "Campus Tour",
      },
      {
        videoCode: "yt-ch1-2",
        title: "How to Concentrate on Studies & Make a Working Routine",
        thumbnailUrl: "/images/satdobato/blog-concentrate.png",
        viewsLabel: "Official Study Guide",
        publishedText: "Chapter One Blog",
        duration: "10 Tips",
        category: "Study Strategy",
      },
      {
        videoCode: "yt-ch1-3",
        title: "School Level to +2 Science & Entrance Study Roadmap",
        thumbnailUrl: "/images/satdobato/banner-hero.png",
        viewsLabel: "Academic Briefing",
        publishedText: "Satdobato Tuition",
        duration: "Guide",
        category: "Tuition & Prep",
      },
    ],
  });

  // Real Google Maps Verified Reviewer Feedback (5.0★)
  await prisma.testimonial.createMany({
    data: [
      {
        studentName: "Ram Ajay Yadav",
        examAndRank: "Google 5.0★ Verified Reviewer",
        quote:
          "Peaceful, clean, and comfortable study environment behind Sapana Ko Ghar in Satdobato — zero distraction for serious exam preparation.",
        vertical: "STUDY_SPACE",
        rating: 5,
        sortOrder: 1,
      },
      {
        studentName: "Pravash Ghimire",
        examAndRank: "Google 5.0★ Verified Reviewer",
        quote:
          "Well-lit curved cubicles, lockers, and focused academic atmosphere that makes 10+ hour daily study effortless.",
        vertical: "COACHING",
        rating: 5,
        sortOrder: 2,
      },
      {
        studentName: "Puso Yadav",
        examAndRank: "Google 5.0★ Verified Reviewer",
        quote:
          "Great location near Satdobato main road with supportive tuition guidance and helpful staff.",
        vertical: "MENTORSHIP",
        rating: 5,
        sortOrder: 3,
      },
    ],
  });

  await prisma.facultyMember.createMany({
    data: [
      {
        name: "Chapter One — +2 Science & Math Faculty",
        designation: "NEB Physics, Mathematics & Entrance Instructors",
        bio: "Dedicated classroom educators helping Class 11/12, SEE, and entrance aspirants build strong problem-solving fundamentals.",
        subjects: "NEB Mathematics, Physics, Entrance Numericals",
        experienceYears: 10,
        avatarUrl: "/images/satdobato/logo.png",
        sortOrder: 1,
      },
      {
        name: "Chapter One — School & Foundation Mentors",
        designation: "Class 6 to Bachelor Subject Specialists",
        bio: "Personalized concept support for school students, +2 Management, CA Foundation, and university courses.",
        subjects: "Science, Accountancy, Economics, Foundation Subjects",
        experienceYears: 8,
        avatarUrl: "/images/satdobato/logo.png",
        sortOrder: 2,
      },
    ],
  });

  await prisma.faqItem.createMany({
    data: [
      {
        question: "Where is Chapter One Study Room located and what are the hours?",
        answer:
          "We are located in Satdobato, Lalitpur (behind Sapana Ko Ghar, less than 50m from the main road). We are open daily from 7:00 AM to 10:00 PM.",
        category: "STUDY_ROOM",
        sortOrder: 1,
      },
      {
        question: "What are the Fan Room and AC Room fees, and how is a desk allotted?",
        answer:
          "Regular monthly packages are Rs. 3,000 for Fan Room and Rs. 4,500 for AC Room (check our active 20% festive offer). No online booking is needed — contact 01-5417111 or WhatsApp 9765012316 and our campus desk assigns your cubicle.",
        category: "STUDY_ROOM",
        sortOrder: 2,
      },
      {
        question: "What tuition classes and entrance preparation do you offer?",
        answer:
          "We offer academic tuition from Class 6 to Bachelor (all subjects), specialized +2 Science & Management (NEB Mathematics & Physics), plus study zones tailored for Loksewa, IOE, Medical, and CA aspirants.",
        category: "GENERAL",
        sortOrder: 3,
      },
    ],
  });

  await prisma.jobOpening.createMany({
    data: [
      {
        title: "+2 NEB Physics & Mathematics Tuition Instructor",
        department: "Tuition Centre",
        location: "Satdobato, Lalitpur",
        employmentType: "Part-time / Full-time",
        description:
          "Lead small-batch +2 Science & Management tuition classes with clear concept explanations and regular problem sets.",
      },
      {
        title: "Study Sanctuary Front-Desk Coordinator",
        department: "Campus Operations",
        location: "Satdobato, Lalitpur",
        employmentType: "Full-time",
        description:
          "Welcome walk-in students behind Sapana Ko Ghar, maintain silent hall discipline, and manage cubicle & locker allotments (7 AM – 10 PM shifts).",
      },
    ],
  });

  await prisma.legalPage.createMany({
    data: [
      {
        slug: "privacy-policy",
        title: "Privacy Policy & Data Protection",
        contentMarkdown:
          "### Data Usage\nChapter One Study Room (Satdobato, Lalitpur) collects your name and phone number strictly for desk allotment, tuition admission follow-up via WhatsApp, and student portal security.",
      },
      {
        slug: "terms",
        title: "Terms of Service & Study Room Code",
        contentMarkdown:
          "### Campus Conduct\nPin-drop silence must be maintained inside reading cubicles at all times (7:00 AM – 10:00 PM). Attempting to capture or redistribute protected portal materials is strictly prohibited.",
      },
    ],
  });

  await prisma.inquiry.create({
    data: {
      studentName: "Sujan Maharjan",
      phone: "+9779841002233",
      email: "sujan@example.com",
      branchId: satdobatoBranch.id,
      vertical: "STUDY_SPACE",
      targetExam: "IOE / +2 Science",
      preferredMode: "AC Room Package (20% Offer)",
      message: "Looking to visit behind Sapana Ko Ghar tomorrow morning for an AC study cubicle.",
      sourcePage: "/inquiry",
      whatsappSent: true,
      status: "NEW",
    },
  });

  console.log("Database seed (Chapter One Satdobato) completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
