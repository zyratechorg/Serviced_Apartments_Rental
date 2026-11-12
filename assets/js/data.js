/**
 * StayNest Demo Data & State Store
 * All pricing, availability, reservations, service requests, and payment records
 * are clearly marked as illustrative frontend DEMO data persisted in localStorage.
 * No real reservations or payment processing occur without backend integration.
 */

(function (window) {
  'use strict';

  // Unique verified stock photography catalog (zero repeated primary assets)
  const MEDIA = {
    heroes: {
      home1: 'https://images.pexels.com/photos/34688219/pexels-photo-34688219.jpeg?auto=compress&cs=tinysrgb&w=1800',
      home1Welcome: 'https://images.pexels.com/photos/29012619/pexels-photo-29012619.jpeg?auto=compress&cs=tinysrgb&w=1400',
      home2: 'https://images.pexels.com/photos/38975400/pexels-photo-38975400.jpeg?auto=compress&cs=tinysrgb&w=1600',
      about: 'https://images.pexels.com/photos/32982349/pexels-photo-32982349.jpeg?auto=compress&cs=tinysrgb&w=1600',
      services: 'https://images.pexels.com/photos/33674436/pexels-photo-33674436.jpeg?auto=compress&cs=tinysrgb&w=1600',
      apartments: 'https://images.pexels.com/photos/5490356/pexels-photo-5490356.jpeg?auto=compress&cs=tinysrgb&w=1600',
      pricing: 'https://images.pexels.com/photos/35203563/pexels-photo-35203563.jpeg?auto=compress&cs=tinysrgb&w=1600',
      contact: 'https://images.pexels.com/photos/7314547/pexels-photo-7314547.jpeg?auto=compress&cs=tinysrgb&w=1600',
      login: 'https://images.pexels.com/photos/18285958/pexels-photo-18285958.jpeg?auto=compress&cs=tinysrgb&w=1400',
      register: 'https://images.pexels.com/photos/8146330/pexels-photo-8146330.jpeg?auto=compress&cs=tinysrgb&w=1400'
    },
    navPreviews: {
      home: 'https://images.pexels.com/photos/34688219/pexels-photo-34688219.jpeg?auto=compress&cs=tinysrgb&w=600',
      about: 'https://images.pexels.com/photos/32982349/pexels-photo-32982349.jpeg?auto=compress&cs=tinysrgb&w=600',
      services: 'https://images.pexels.com/photos/33674436/pexels-photo-33674436.jpeg?auto=compress&cs=tinysrgb&w=600',
      apartments: 'https://images.pexels.com/photos/5490356/pexels-photo-5490356.jpeg?auto=compress&cs=tinysrgb&w=600',
      pricing: 'https://images.pexels.com/photos/35203563/pexels-photo-35203563.jpeg?auto=compress&cs=tinysrgb&w=600',
      contact: 'https://images.pexels.com/photos/7314547/pexels-photo-7314547.jpeg?auto=compress&cs=tinysrgb&w=600'
    },
    apartments: {
      studio: 'https://images.pexels.com/photos/4740494/pexels-photo-4740494.jpeg?auto=compress&cs=tinysrgb&w=1200',
      oneBed: 'https://images.pexels.com/photos/30386991/pexels-photo-30386991.jpeg?auto=compress&cs=tinysrgb&w=1200',
      twoBed: 'https://images.pexels.com/photos/6580416/pexels-photo-6580416.jpeg?auto=compress&cs=tinysrgb&w=1200',
      executive: 'https://images.pexels.com/photos/7587828/pexels-photo-7587828.jpeg?auto=compress&cs=tinysrgb&w=1200',
      family: 'https://images.pexels.com/photos/33058942/pexels-photo-33058942.jpeg?auto=compress&cs=tinysrgb&w=1200',
      penthouse: 'https://images.pexels.com/photos/20418771/pexels-photo-20418771.jpeg?auto=compress&cs=tinysrgb&w=1200'
    },
    experience: {
      comfort: 'https://images.pexels.com/photos/6903157/pexels-photo-6903157.jpeg?auto=compress&cs=tinysrgb&w=1200',
      work: 'https://images.pexels.com/photos/36123565/pexels-photo-36123565.jpeg?auto=compress&cs=tinysrgb&w=1200',
      relax: 'https://images.pexels.com/photos/6957081/pexels-photo-6957081.jpeg?auto=compress&cs=tinysrgb&w=1200',
      reach: 'https://images.pexels.com/photos/18285887/pexels-photo-18285887.jpeg?auto=compress&cs=tinysrgb&w=1200'
    },
    gallery: {
      living: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=85',
      bedroom: 'https://images.pexels.com/photos/8135289/pexels-photo-8135289.jpeg?auto=compress&cs=tinysrgb&w=1200',
      kitchen: 'https://images.pexels.com/photos/7166645/pexels-photo-7166645.jpeg?auto=compress&cs=tinysrgb&w=1200',
      dining: 'https://images.pexels.com/photos/7195739/pexels-photo-7195739.jpeg?auto=compress&cs=tinysrgb&w=1200',
      bath: 'https://images.pexels.com/photos/7031840/pexels-photo-7031840.jpeg?auto=compress&cs=tinysrgb&w=1200',
      exterior: 'https://images.pexels.com/photos/3137050/pexels-photo-3137050.jpeg?auto=compress&cs=tinysrgb&w=1200',
      stoneBed: 'https://images.pexels.com/photos/12913382/pexels-photo-12913382.jpeg?auto=compress&cs=tinysrgb&w=1200',
      woodBath: 'https://images.pexels.com/photos/8381834/pexels-photo-8381834.jpeg?auto=compress&cs=tinysrgb&w=1200'
    },
    locations: {
      london: 'https://images.pexels.com/photos/14936005/pexels-photo-14936005.jpeg?auto=compress&cs=tinysrgb&w=1200',
      dubai: 'https://images.pexels.com/photos/30554306/pexels-photo-30554306.jpeg?auto=compress&cs=tinysrgb&w=1200',
      newYork: 'https://images.pexels.com/photos/8569166/pexels-photo-8569166.jpeg?auto=compress&cs=tinysrgb&w=1200',
      paris: 'https://images.pexels.com/photos/29731407/pexels-photo-29731407.jpeg?auto=compress&cs=tinysrgb&w=1200'
    },
    services: {
      housekeeping: 'https://images.pexels.com/photos/6585757/pexels-photo-6585757.jpeg?auto=compress&cs=tinysrgb&w=1000',
      laundry: 'https://images.pexels.com/photos/8774371/pexels-photo-8774371.jpeg?auto=compress&cs=tinysrgb&w=1000',
      airport: 'https://images.pexels.com/photos/11409541/pexels-photo-11409541.jpeg?auto=compress&cs=tinysrgb&w=1000',
      grocery: 'https://images.pexels.com/photos/3962294/pexels-photo-3962294.jpeg?auto=compress&cs=tinysrgb&w=1000',
      maintenance: 'https://images.pexels.com/photos/1054397/pexels-photo-1054397.jpeg?auto=compress&cs=tinysrgb&w=1000',
      linen: 'https://images.pexels.com/photos/3822844/pexels-photo-3822844.jpeg?auto=compress&cs=tinysrgb&w=1000',
      concierge: 'https://images.pexels.com/photos/3822839/pexels-photo-3822839.jpeg?auto=compress&cs=tinysrgb&w=1000'
    },
    portraits: {
      guest1: 'https://images.pexels.com/photos/30609905/pexels-photo-30609905.jpeg?auto=compress&cs=tinysrgb&w=600',
      guest2: 'https://images.pexels.com/photos/39974547/pexels-photo-39974547.jpeg?auto=compress&cs=tinysrgb&w=600',
      guest3: 'https://images.pexels.com/photos/29852852/pexels-photo-29852852.jpeg?auto=compress&cs=tinysrgb&w=600',
      profile: 'https://images.pexels.com/photos/37148308/pexels-photo-37148308.jpeg?auto=compress&cs=tinysrgb&w=600'
    }
  };

  // Core 6 Serviced Apartment Categories (with illustrative demo pricing)
  const APARTMENTS = [
    {
      id: 'apt-studio',
      name: 'Studio Apartment',
      collectionName: 'Urban Studio',
      category: 'Studio',
      city: 'London',
      neighborhood: 'Mayfair & Marylebone',
      bedrooms: 0,
      bedroomLabel: 'Studio',
      bathrooms: 1,
      capacity: 2,
      areaSqm: 44,
      nightlyPrice: 185,
      weeklyPrice: 1160,
      monthlyPrice: 4250,
      stayDurations: ['Short Stay', 'Weekly Stay', 'Monthly Stay'],
      amenities: ['Fiber Wi-Fi', 'Kitchenette', 'Work Desk', 'Smart TV', 'Weekly Housekeeping'],
      image: MEDIA.apartments.studio,
      gallery: [MEDIA.apartments.studio, MEDIA.gallery.kitchen, MEDIA.experience.work, MEDIA.gallery.bath],
      description: 'Thoughtfully zoned open-plan residence featuring bespoke oak joinery, an ergonomic study nook, rainfall shower, and fully equipped culinary alcove.',
      floorPlan: 'Open living & sleeping zone (32 m²), compact designer kitchen (7 m²), stone bath (5 m²).',
      checkInOut: 'Check-in from 15:00 · Check-out until 11:00 (Flexible demo requests available)',
      houseRules: 'Non-smoking residence · Quiet hours 22:00–07:00 · Pets subject to building approval'
    },
    {
      id: 'apt-one-bed',
      name: 'One Bedroom Apartment',
      collectionName: 'Boutique Residence',
      category: 'One Bedroom',
      city: 'Paris',
      neighborhood: '8th Arrondissement',
      bedrooms: 1,
      bedroomLabel: '1 Bedroom',
      bathrooms: 1,
      capacity: 2,
      areaSqm: 65,
      nightlyPrice: 245,
      weeklyPrice: 1540,
      monthlyPrice: 5600,
      stayDurations: ['Short Stay', 'Weekly Stay', 'Monthly Stay'],
      amenities: ['Fiber Wi-Fi', 'Full Kitchen', 'Washer & Dryer', 'Private Balcony', 'Nespresso Bar'],
      image: MEDIA.apartments.oneBed,
      gallery: [MEDIA.apartments.oneBed, MEDIA.experience.comfort, MEDIA.gallery.dining, MEDIA.gallery.woodBath],
      description: 'Calm sunlit retreat separating a serene king bedroom from an inviting lounge and dining kitchen—crafted for solo executives and couples.',
      floorPlan: 'Living & dining salon (28 m²), separate king bedroom (20 m²), kitchen & bath (17 m²).',
      checkInOut: 'Check-in from 15:00 · Check-out until 11:00',
      houseRules: 'Non-smoking residence · No unregistered events · Respectful residential community'
    },
    {
      id: 'apt-two-bed',
      name: 'Two Bedroom Apartment',
      collectionName: 'Corner Suite',
      category: 'Two Bedroom',
      city: 'New York',
      neighborhood: 'Tribeca Waterfront',
      bedrooms: 2,
      bedroomLabel: '2 Bedrooms',
      bathrooms: 2,
      capacity: 4,
      areaSqm: 98,
      nightlyPrice: 340,
      weeklyPrice: 2150,
      monthlyPrice: 7850,
      stayDurations: ['Short Stay', 'Weekly Stay', 'Monthly Stay', 'Corporate Stay'],
      amenities: ['Fiber Wi-Fi', 'Full Kitchen', 'Washer & Dryer', '2 Bathrooms', 'Dining Table'],
      image: MEDIA.apartments.twoBed,
      gallery: [MEDIA.apartments.twoBed, MEDIA.gallery.stoneBed, MEDIA.experience.reach, MEDIA.experience.relax],
      description: 'Expansive dual-suite layout offering two en-suite bedrooms, an open entertaining kitchen, and generous natural light across corner glazing.',
      floorPlan: 'Open lounge & 6-seat dining (42 m²), primary suite (24 m²), guest suite (20 m²), baths (12 m²).',
      checkInOut: 'Check-in from 15:00 · Check-out until 11:00',
      houseRules: 'Non-smoking residence · Quiet hours 22:00–07:00 · Building concierge registration required'
    },
    {
      id: 'apt-executive',
      name: 'Executive Apartment',
      collectionName: 'Executive Suite',
      category: 'Executive',
      city: 'London',
      neighborhood: 'Canary Wharf',
      bedrooms: 1,
      bedroomLabel: '1 Bed + Study',
      bathrooms: 1.5,
      capacity: 2,
      areaSqm: 78,
      nightlyPrice: 295,
      weeklyPrice: 1850,
      monthlyPrice: 6750,
      stayDurations: ['Weekly Stay', 'Monthly Stay', 'Corporate Stay'],
      amenities: ['Dedicated Study', 'Dual-Monitor Ready', 'Fiber Wi-Fi', 'Full Kitchen', 'Gym Access'],
      image: MEDIA.apartments.executive,
      gallery: [MEDIA.apartments.executive, MEDIA.experience.work, MEDIA.gallery.bedroom, MEDIA.gallery.bath],
      description: 'Tailored for corporate relocations and extended business travel, pairing a dedicated acoustic study room with residential comfort.',
      floorPlan: 'Lounge & dining (31 m²), acoustic study room (12 m²), king suite (23 m²), baths (12 m²).',
      checkInOut: 'Priority digital check-in · Check-out until 12:00 (Corporate demo terms)',
      houseRules: 'Non-smoking residence · Ideal for quiet remote work and long-term corporate assignments'
    },
    {
      id: 'apt-family',
      name: 'Premium Family Apartment',
      collectionName: 'Family Residence',
      category: 'Family',
      city: 'Dubai',
      neighborhood: 'Dubai Marina Promenade',
      bedrooms: 3,
      bedroomLabel: '3 Bedrooms',
      bathrooms: 2.5,
      capacity: 6,
      areaSqm: 142,
      nightlyPrice: 430,
      weeklyPrice: 2720,
      monthlyPrice: 9900,
      stayDurations: ['Short Stay', 'Weekly Stay', 'Monthly Stay'],
      amenities: ['Full Kitchen', 'Washer & Dryer', 'Private Balcony', 'Crib on Request', 'Pool Access'],
      image: MEDIA.apartments.family,
      gallery: [MEDIA.apartments.family, MEDIA.gallery.living, MEDIA.gallery.kitchen, MEDIA.gallery.woodBath],
      description: 'Generous residential sanctuary designed for families and extended relocations—complete with full culinary island, family dining, and waterfront terrace.',
      floorPlan: 'Grand living & dining (56 m²), 3 bedrooms (58 m²), chef kitchen & 2.5 baths (28 m²).',
      checkInOut: 'Check-in from 15:00 · Check-out until 11:00',
      houseRules: 'Family-friendly · Non-smoking indoors · Balcony safety guidelines apply'
    },
    {
      id: 'apt-penthouse',
      name: 'Luxury Penthouse',
      collectionName: 'Premium Penthouse',
      category: 'Penthouse',
      city: 'Dubai',
      neighborhood: 'Downtown Skyline',
      bedrooms: 3,
      bedroomLabel: '3 Bed Sky Suite',
      bathrooms: 3,
      capacity: 6,
      areaSqm: 210,
      nightlyPrice: 680,
      weeklyPrice: 4350,
      monthlyPrice: 15800,
      stayDurations: ['Short Stay', 'Weekly Stay', 'Monthly Stay', 'Corporate Stay'],
      amenities: ['Panoramic Terrace', 'Private Study', 'Concierge 24/7', 'Full Kitchen', 'Soaking Tub'],
      image: MEDIA.apartments.penthouse,
      gallery: [MEDIA.apartments.penthouse, MEDIA.gallery.living, MEDIA.experience.comfort, MEDIA.experience.relax],
      description: 'Top-floor architectural residence featuring wrap-around skyline terraces, curated art, marble kitchen island, and private residential concierge.',
      floorPlan: 'Skyline salon & terrace (95 m²), 3 en-suite bedrooms (82 m²), private study & gallery (33 m²).',
      checkInOut: 'Dedicated concierge arrival · Flexible check-out requests',
      houseRules: 'Non-smoking residence · Private resident access · Respectful evening sound policy'
    }
  ];

  // Sample Locations (Editable Demo Data)
  const LOCATIONS = [
    {
      id: 'loc-london',
      city: 'London',
      neighborhood: 'Mayfair & Canary Wharf',
      categories: 'Studios, One Bedroom & Executive Suites',
      description: 'Walkable Georgian crescents and riverfront business quarters within minutes of Underground links and artisan grocers.',
      attractions: ['Hyde Park', 'Bond Street Galleries', 'Canary Wharf Pier'],
      availableSample: '14 Sample Residences',
      coords: '51.5074° N, 0.1278° W',
      image: MEDIA.locations.london
    },
    {
      id: 'loc-dubai',
      city: 'Dubai',
      neighborhood: 'Dubai Marina & Downtown',
      categories: 'Family Residences & Luxury Penthouses',
      description: 'Sun-drenched coastal promenades and architectural towers offering private terraces, concierge desks, and year-round calm.',
      attractions: ['Marina Walk', 'Dubai Opera District', 'Jumeirah Beach'],
      availableSample: '11 Sample Residences',
      coords: '25.2048° N, 55.2708° E',
      image: MEDIA.locations.dubai
    },
    {
      id: 'loc-newyork',
      city: 'New York',
      neighborhood: 'Tribeca & Hudson River',
      categories: 'Two Bedroom Suites & Lofts',
      description: 'Cast-iron residential heritage paired with quiet tree-lined blocks, independent bakeries, and riverfront running paths.',
      attractions: ['Hudson River Park', 'SoHo Design District', 'Brookfield Place'],
      availableSample: '9 Sample Residences',
      coords: '40.7195° N, 74.0089° W',
      image: MEDIA.locations.newYork
    },
    {
      id: 'loc-paris',
      city: 'Paris',
      neighborhood: '8th Arrondissement & Left Bank',
      categories: 'Studios & One Bedroom Apartments',
      description: 'Haussmannian proportions reimagined with warm oak flooring, linen drapery, and quiet courtyard light near neighborhood boulangeries.',
      attractions: ['Parc Monceau', 'Champs-Élysées', 'Rue Saint-Honoré'],
      availableSample: '8 Sample Residences',
      coords: '48.8738° N, 2.3118° E',
      image: MEDIA.locations.paris
    }
  ];

  // Sample Configurable Services
  const SERVICES = [
    {
      id: 'srv-housekeeping',
      title: 'Housekeeping',
      category: 'Housekeeping',
      description: 'Scheduled weekly linen refresh or additional on-demand apartment care carried out with eco-certified botanical products.',
      availability: 'Daily 09:00 – 18:00 (Configurable Sample Service)',
      icon: 'sparkles',
      image: MEDIA.services.housekeeping
    },
    {
      id: 'srv-laundry',
      title: 'Laundry Assistance',
      category: 'Laundry',
      description: 'Doorstep garment collection, gentle eco-cleaning, pressing, and folded return directly to your apartment wardrobe.',
      availability: 'Mon – Sat · 24h Turnaround (Sample)',
      icon: 'shirt',
      image: MEDIA.services.laundry
    },
    {
      id: 'srv-airport',
      title: 'Airport Transfer',
      category: 'Airport Transfer',
      description: 'Private executive sedan meet-and-greet coordinated with your flight arrival and seamless apartment key handover.',
      availability: '24/7 Pre-Booked Arrival (Sample)',
      icon: 'car',
      image: MEDIA.services.airport
    },
    {
      id: 'srv-grocery',
      title: 'Room Service / Grocery Assistance',
      category: 'Grocery Assistance',
      description: 'Pre-arrival pantry stocking and curated local market deliveries placed neatly inside your apartment refrigerator.',
      availability: 'Daily 08:00 – 21:00 (Sample)',
      icon: 'shopping-bag',
      image: MEDIA.services.grocery
    },
    {
      id: 'srv-maintenance',
      title: 'Maintenance Support',
      category: 'Maintenance',
      description: 'Prompt in-residence technical care for climate control, appliances, lighting, and plumbing without disruption.',
      availability: 'On-Call 07:00 – 23:00 (Sample)',
      icon: 'wrench',
      image: MEDIA.services.maintenance
    },
    {
      id: 'srv-wifi',
      title: 'Wi-Fi and Work Support',
      category: 'Additional Amenities',
      description: 'Dedicated high-speed fiber connectivity plus on-request monitor stands, ergonomic chairs, and desk accessories.',
      availability: '24/7 Network & Setup Support (Sample)',
      icon: 'wifi',
      image: MEDIA.experience.work
    },
    {
      id: 'srv-extended',
      title: 'Extended Stay Assistance',
      category: 'Additional Amenities',
      description: 'Tailored long-stay linen packages, flexible extension scheduling, and local neighborhood orientation for stays of 30+ nights.',
      availability: 'Dedicated Long-Stay Desk (Sample)',
      icon: 'calendar-check',
      image: MEDIA.services.linen
    },
    {
      id: 'srv-concierge',
      title: 'Guest Concierge',
      category: 'Concierge Support',
      description: 'Local dining reservations, cultural passes, dry-cleaning coordination, and thoughtful personal hospitality support.',
      availability: '08:00 – 22:00 Daily (Sample)',
      icon: 'bell',
      image: MEDIA.services.concierge
    }
  ];

  // Sample Demo Testimonials
  const TESTIMONIALS = [
    {
      name: 'Elena Vance (Sample Guest)',
      stayType: 'Extended Corporate Stay · 6 Weeks in London',
      review: 'Having a separate acoustic study and a calm, sunlit kitchen changed how I experience business travel. It felt like my own London flat from evening one.',
      image: MEDIA.portraits.guest1
    },
    {
      name: 'Marcus Thornton (Sample Guest)',
      stayType: 'Family Relocation · 3 Weeks in Dubai',
      review: 'The Three Bedroom Family Residence gave our children space to unwind while keeping us steps from cafés and the marina promenade.',
      image: MEDIA.portraits.guest2
    },
    {
      name: 'Amélie Laurent (Sample Guest)',
      stayType: 'Boutique Design Project · 14 Nights in Paris',
      review: 'Thoughtful linen textures, quiet courtyard mornings, and seamless weekly housekeeping without hotel intrusion. Pure residential calm.',
      image: MEDIA.portraits.guest3
    }
  ];

  const PRICING_FAQS = [
    {
      q: 'Are utilities included? (Illustrative Demo Policy)',
      a: 'In StayNest sample packages, electricity, water, heating/cooling, and high-speed fiber Wi-Fi are bundled into the displayed nightly, weekly, and monthly rates.'
    },
    {
      q: 'Is there a minimum stay?',
      a: 'Short Stays start from 2 nights in select residences, while Weekly (7+ nights) and Monthly (30+ nights) packages unlock progressive long-stay rates.'
    },
    {
      q: 'Are monthly bookings available?',
      a: 'Yes. Monthly and Extended Corporate stays are a core StayNest specialty, offering transparent monthly invoicing and optional linen refresh schedules.'
    },
    {
      q: 'Can I modify my reservation?',
      a: 'In demo mode, you can submit a modification or cancellation request directly from the Guest Dashboard under My Reservations.'
    },
    {
      q: 'What are the cancellation terms?',
      a: 'Configurable sample terms allow free date changes up to 7 days prior to check-in for short stays and 14 days for monthly stays until confirmed by property management.'
    },
    {
      q: 'Is a security deposit required?',
      a: 'An illustrative refundable security deposit hold applies to weekly and monthly demo bookings and is clearly itemised prior to confirmation.'
    }
  ];

  // Default Demo Guest & Seed Data for localStorage
  const DEFAULT_USER = {
    fullName: 'Daniel Mercer',
    email: 'guest@staynest.demo',
    phone: '+44 20 7946 0821',
    country: 'United Kingdom',
    address: '18 Grosvenor Crescent, Belgravia, London',
    avatar: MEDIA.portraits.profile,
    isDemoSignedIn: true
  };

  const DEFAULT_RESERVATIONS = [
    {
      id: 'SN-DEMO-8421',
      apartmentId: 'apt-executive',
      apartmentName: 'Executive Apartment',
      location: 'London · Canary Wharf',
      checkIn: '2026-11-10',
      checkOut: '2026-11-24',
      guests: 1,
      amount: 3920,
      status: 'Checked In (demo)',
      notes: 'Late arrival requested · Ergonomic desk setup'
    },
    {
      id: 'SN-DEMO-8490',
      apartmentId: 'apt-one-bed',
      apartmentName: 'One Bedroom Apartment',
      location: 'Paris · 8th Arrondissement',
      checkIn: '2026-12-08',
      checkOut: '2026-12-15',
      guests: 2,
      amount: 1620,
      status: 'Confirmed (demo)',
      notes: 'High-floor quiet courtyard preferred'
    },
    {
      id: 'SN-DEMO-8514',
      apartmentId: 'apt-family',
      apartmentName: 'Premium Family Apartment',
      location: 'Dubai · Dubai Marina Promenade',
      checkIn: '2026-12-18',
      checkOut: '2026-12-31',
      guests: 4,
      amount: 5640,
      status: 'Pending (demo)',
      notes: 'Airport transfer enquiry included'
    },
    {
      id: 'SN-DEMO-8102',
      apartmentId: 'apt-studio',
      apartmentName: 'Studio Apartment',
      location: 'London · Mayfair & Marylebone',
      checkIn: '2026-09-02',
      checkOut: '2026-09-09',
      guests: 1,
      amount: 1240,
      status: 'Completed (demo)',
      notes: 'Completed autumn stay'
    }
  ];

  const DEFAULT_SERVICES = [
    {
      id: 'SRV-DEMO-301',
      reservationId: 'SN-DEMO-8421',
      serviceType: 'Housekeeping',
      preferredDate: '2026-11-14',
      preferredTime: '10:30',
      notes: 'Extra fresh bath towels and linen refresh',
      status: 'In Progress'
    },
    {
      id: 'SRV-DEMO-302',
      reservationId: 'SN-DEMO-8421',
      serviceType: 'Airport Transfer',
      preferredDate: '2026-11-24',
      preferredTime: '14:00',
      notes: 'Heathrow Terminal 5 departure sedan',
      status: 'Submitted'
    },
    {
      id: 'SRV-DEMO-289',
      reservationId: 'SN-DEMO-8102',
      serviceType: 'Grocery Assistance',
      preferredDate: '2026-09-02',
      preferredTime: '16:00',
      notes: 'Organic breakfast pantry welcome basket',
      status: 'Completed'
    }
  ];

  const DEFAULT_PAYMENTS = [
    {
      txId: 'TXN-DEMO-9012',
      bookingId: 'SN-DEMO-8421',
      date: '2026-11-05',
      method: 'Demo Corporate Invoice',
      amount: 3920,
      deposit: 500,
      status: 'Paid (Demo)',
      refundStatus: 'Deposit Held (Demo)'
    },
    {
      txId: 'TXN-DEMO-9045',
      bookingId: 'SN-DEMO-8490',
      date: '2026-11-09',
      method: 'Demo Card Placeholder',
      amount: 810,
      deposit: 0,
      status: 'Partial Paid (Demo)',
      refundStatus: 'N/A'
    },
    {
      txId: 'TXN-DEMO-8801',
      bookingId: 'SN-DEMO-8102',
      date: '2026-08-29',
      method: 'Demo Bank Transfer',
      amount: 1240,
      deposit: 300,
      status: 'Paid (Demo)',
      refundStatus: 'Deposit Released (Demo)'
    }
  ];

  const DEFAULT_NOTIFICATIONS = [
    {
      id: 'NOTIF-1',
      category: 'Check-in Information',
      title: 'Welcome to Canary Wharf Residence (Demo)',
      message: 'Your digital access code for SN-DEMO-8421 is active through 24 Nov 2026.',
      date: '2 hours ago',
      read: false
    },
    {
      id: 'NOTIF-2',
      category: 'Service Request Updates',
      title: 'Housekeeping Scheduled (Demo)',
      message: 'Request SRV-DEMO-301 has been assigned for 14 Nov at 10:30.',
      date: 'Yesterday',
      read: false
    },
    {
      id: 'NOTIF-3',
      category: 'Payment Notifications',
      title: 'Sample Invoice Ready (Demo)',
      message: 'Illustrative receipt TXN-DEMO-9012 is available in your Payments tab.',
      date: '3 days ago',
      read: true
    },
    {
      id: 'NOTIF-4',
      category: 'Reservation Reminders',
      title: 'Upcoming Paris Stay (Demo)',
      message: 'One Bedroom Apartment (SN-DEMO-8490) begins 08 Dec 2026.',
      date: '5 days ago',
      read: true
    }
  ];

  const KEYS = {
    user: 'sn_demo_user_v3',
    reservations: 'sn_demo_reservations_v3',
    services: 'sn_demo_services_v3',
    payments: 'sn_demo_payments_v3',
    notifications: 'sn_demo_notifications_v3',
    enquiries: 'sn_demo_enquiries_v3',
    registeredAccounts: 'sn_demo_accounts_v3'
  };

  function getStore(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) {
        window.localStorage.setItem(key, JSON.stringify(fallback));
        return JSON.parse(JSON.stringify(fallback));
      }
      return JSON.parse(raw);
    } catch (e) {
      return JSON.parse(JSON.stringify(fallback));
    }
  }

  function setStore(key, val) {
    try {
      window.localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      // Safe fallback if storage quota disabled
    }
  }

  window.StayNestData = {
    MEDIA,
    APARTMENTS,
    LOCATIONS,
    SERVICES,
    TESTIMONIALS,
    PRICING_FAQS,
    KEYS,
    getUser: () => getStore(KEYS.user, DEFAULT_USER),
    saveUser: (u) => setStore(KEYS.user, u),
    getReservations: () => getStore(KEYS.reservations, DEFAULT_RESERVATIONS),
    saveReservations: (list) => setStore(KEYS.reservations, list),
    getServices: () => getStore(KEYS.services, DEFAULT_SERVICES),
    saveServices: (list) => setStore(KEYS.services, list),
    getPayments: () => getStore(KEYS.payments, DEFAULT_PAYMENTS),
    savePayments: (list) => setStore(KEYS.payments, list),
    getNotifications: () => getStore(KEYS.notifications, DEFAULT_NOTIFICATIONS),
    saveNotifications: (list) => setStore(KEYS.notifications, list),
    getEnquiries: () => getStore(KEYS.enquiries, []),
    saveEnquiries: (list) => setStore(KEYS.enquiries, list),
    getAccounts: () => getStore(KEYS.registeredAccounts, []),
    saveAccounts: (list) => setStore(KEYS.registeredAccounts, list),
    formatCurrency: (num) => '$' + Number(num || 0).toLocaleString('en-US')
  };
})(window);

