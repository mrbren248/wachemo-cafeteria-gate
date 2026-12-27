import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Home,
  Building2,
  GraduationCap,
  MapPin,
  BookOpen,
  Newspaper,
  MessageSquareWarning,
  Phone,
  Shield,
  Menu,
  X,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Search,
  Navigation,
  Lock,
  LogOut,
  Plus,
  Trash2,
  Send,
  ArrowRight,
  Globe,
  Mail,
  ChevronRight
} from 'lucide-react';

// ============================================================================
// HELPER UTILITIES (SHA-256, SCRIPT LOADER, BRAND EMBLEM)
// ============================================================================
async function hashPin(pin) {
  const enc = new TextEncoder();
  const buf = await crypto.subtle.digest('SHA-256', enc.encode(String(pin)));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(s);
  });
}

function WachemoGateLogo({ className = 'w-10 h-10' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="64" height="64" rx="14" fill="#0f172a" />
      <path d="M12 46L30 16H40L24 46H12Z" fill="#f8fafc" />
      <path d="M26 46L42 18L52 22L36 46H26Z" fill="#38bdf8" />
      <path d="M10 46H54V51H10V46Z" fill="#d97706" />
    </svg>
  );
}

// ============================================================================
// CAMPUS DATA: 3D MAP BUILDINGS, REAL WCU COLLEGES, NEWS & LEADERSHIP
// ============================================================================
const WCU_OFFICIAL_INFO = {
  mottoEn: 'Let your light shine in the society!',
  mottoAm: 'ብርሃናችሁ በማህበረሰቡ ውስጥ ይብራ',
  established: 2012,
  initialStudents: 538,
  currentStudents: '30,000+',
  departments: 73,
  ugPrograms: 73,
  pgPrograms: 73,
  collegesCount: 7,
  hospital: 'Nigist Eleni Mohammed Memorial Comprehensive Specialized Hospital',
  branchCampus: 'Durame Campus (Kambata Tambaro Zone, ~60 km from Hossana)',
  centers: ['Shone Centre', 'Homacho Centre', 'Gimbichu Centre', 'Mudula Centre', 'Halaba Centre'],
  vision:
    'To be the leading comprehensive sector university in Ethiopia in academic excellence, research and innovation, and community service by 2030.',
  focusAreas: ['Agro-processing', 'Medical Tourism', 'Sustainable Energy', 'Integrated Community Development'],
  emails: {
    general: 'info@wcu.edu.et',
    registrar: 'registrarpos@wcu.edu.et',
    ict: 'ict2@wcu.edu.et'
  },
  leadership: [
    { name: 'Dr. Dawit Hayeso', role: 'President, Wachemo University' },
    { name: 'Sara Shikur (PhD)', role: 'Vice President for Academic, Research, Technology Transfer & Community Service' },
    { name: 'Ermias Molito (PhD)', role: 'Administration & Development Vice President' },
    { name: 'Mr. Zewdie Kifle', role: 'Vice President, Durame Campus' }
  ]
};

const DEFAULT_HERO_IMAGE =
  'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1600&q=80';

const WCU_MAP_BUILDINGS = [
  {
    id: 'gate',
    name: 'Wachemo Main Gate',
    zone: 'South Entrance',
    hours: 'Open 24 Hours',
    color: 0x0284c7,
    pos: [0, 0, 14],
    size: [7, 3.2, 2.2],
    img: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=900&q=80',
    desc: 'Iconic slanted cantilevered concrete entrance arch welcoming students, faculty, and visitors to the peaceful Hossana main campus.'
  },
  {
    id: 'admin',
    name: 'Administration Building',
    zone: 'Central Plaza',
    hours: 'Mon–Fri, 8:00 AM – 5:00 PM',
    color: 0x1e293b,
    pos: [0, 0, 4],
    size: [6, 4.2, 4],
    img: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=900&q=80',
    desc: 'Houses the Office of the President, Registrar, Finance Directorate, and Student Admissions services.'
  },
  {
    id: 'library',
    name: 'Central Library',
    zone: 'Academic Core',
    hours: 'Daily, 7:00 AM – 10:00 PM',
    color: 0xb45309,
    pos: [-8, 0, 0],
    size: [5.5, 3.6, 5],
    img: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=900&q=80',
    desc: 'Quiet multi-story academic library with serene reading halls, digital journals, and computer study stations.'
  },
  {
    id: 'engineering',
    name: 'Engineering & Technology Complex',
    zone: 'West Campus',
    hours: 'Mon–Sat, 7:30 AM – 8:00 PM',
    color: 0x0369a1,
    pos: [-11, 0, -9],
    size: [6.5, 3.8, 4.2],
    img: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=900&q=80',
    desc: 'Classrooms and laboratories for Civil, Electrical, Mechanical Engineering, and Architecture.'
  },
  {
    id: 'computing',
    name: 'Computing & Informatics Block',
    zone: 'North-West Academic Zone',
    hours: 'Mon–Sat, 8:00 AM – 8:00 PM',
    color: 0x334155,
    pos: [-2, 0, -10],
    size: [5.5, 3.5, 4],
    img: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=900&q=80',
    desc: 'Home to Software Engineering, Computer Science, and Information Systems computer labs.'
  },
  {
    id: 'health',
    name: 'Medicine & Health Sciences',
    zone: 'East Campus',
    hours: 'Daily, 7:00 AM – 9:00 PM',
    color: 0x9f1239,
    pos: [9, 0, 1],
    size: [6, 3.8, 4.5],
    img: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=900&q=80',
    desc: 'Clinical simulation labs, nursing, pharmacy, and public health lecture auditoriums.'
  },
  {
    id: 'cafeteria',
    name: 'Main Student Cafeteria',
    zone: 'Student Life District',
    hours: 'Daily: 6:30–8:30, 11:30–13:30, 16:30–19:00',
    color: 0x0ea5e9,
    pos: [8, 0, -9],
    size: [6, 2.8, 5],
    img: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80',
    desc: 'Primary dining facility serving thousands of students daily with Smart QR Gate Verification.'
  },
  {
    id: 'dorm',
    name: 'Student Dormitories',
    zone: 'North Residential Zone',
    hours: 'Open 24 Hours (Residents)',
    color: 0x475569,
    pos: [2, 0, -18],
    size: [11, 4.4, 3.6],
    img: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=900&q=80',
    desc: 'On-campus residential halls with quiet study lounges, water supply, and 24/7 campus security.'
  }
];

const WCU_COLLEGES = [
  {
    name: 'College of Engineering & Technology',
    category: 'Engineering',
    programs: ['Civil Engineering', 'Electrical & Computer Eng.', 'Mechanical Engineering', 'Architecture', 'Software Engineering'],
    students: '5,200+'
  },
  {
    name: 'College of Natural & Computational Sciences',
    category: 'Science',
    programs: ['Computer Science', 'Biology', 'Chemistry', 'Physics', 'Mathematics', 'Statistics'],
    students: '4,400+'
  },
  {
    name: 'College of Medicine & Health Sciences',
    category: 'Health',
    programs: ['Medicine', 'Nursing', 'Pharmacy', 'Public Health', 'Medical Laboratory Science'],
    students: '4,800+'
  },
  {
    name: 'College of Agricultural Sciences',
    category: 'Agriculture',
    programs: ['Plant Science', 'Animal Science', 'Natural Resource Management', 'Agro-processing', 'Rural Development'],
    students: '3,600+'
  },
  {
    name: 'College of Business & Economics',
    category: 'Business',
    programs: ['Accounting & Finance', 'Management', 'Economics', 'Marketing Management'],
    students: '4,200+'
  },
  {
    name: 'College of Social Sciences & Humanities',
    category: 'Social',
    programs: ['History & Heritage Management', 'Sociology', 'Geography', 'English Language', 'Law'],
    students: '4,500+'
  },
  {
    name: 'College of Education & Behavioral Sciences',
    category: 'Education',
    programs: ['Educational Planning & Management', 'Psychology', 'Special Needs Education', 'Pedagogy'],
    students: '3,300+'
  }
];

const INITIAL_NEWS = [
  {
    id: 'n1',
    title: 'Wachemo University Partners with Aspire Institute for Global Leadership Program',
    date: 'Sep 22, 2026',
    category: 'Partnership',
    summary:
      'WCU signed a strategic Memorandum of Understanding (MoU) with the Aspire Institute to launch a global leadership program for students.'
  },
  {
    id: 'n2',
    title: 'WCU Celebrates 17th Graduation Ceremony — 1,479 Graduates',
    date: 'Jun 27, 2026',
    category: 'Graduation',
    summary:
      'President Dr. Dawit Hayeso congratulated 1,479 regular, continuing, postgraduate, and specialty graduates at the Hossana main campus.'
  },
  {
    id: 'n3',
    title: 'First International Conference Held at Professor Beyene Petros Hall',
    date: 'May 08, 2026',
    category: 'Research',
    summary:
      'Scholars gathered under the theme "Building Resilient National Systems in the Era of Broad International Chaos: Multidisciplinary Perspectives."'
  },
  {
    id: 'n4',
    title: '2018 E.C. Harmony & Campus Beautification Initiative Launched',
    date: 'Jul 29, 2026',
    category: 'Community',
    summary:
      'Wachemo University officially kicked off the annual campus serenity and tree-planting campaign across the main campus under the theme "Let us plant hope!"'
  }
];

const ISSUE_CATEGORIES = [
  'Dormitory & Accommodation',
  'Cafeteria & Dining',
  'Electricity & Water Supply',
  'Wi-Fi & IT Services',
  'Classrooms & Labs',
  'Campus Security',
  'Health Clinic',
  'Library Services',
  'Other'
];

// ============================================================================
// INTERACTIVE 3D & REAL-PHOTO CAMPUS MAP COMPONENT (THREE.JS)
// ============================================================================
function WachemoCampusMap3D({ selectedBuildingId, onSelectBuilding, onNavigate }) {
  const containerRef = useRef(null);
  const [threeReady, setThreeReady] = useState(Boolean(window.THREE));
  const [viewMode, setViewMode] = useState('3d');
  const [searchQuery, setSearchQuery] = useState('');
  const [startBuildingId, setStartBuildingId] = useState('gate');
  const [showDirections, setShowDirections] = useState(false);

  const activeBuilding = useMemo(
    () => WCU_MAP_BUILDINGS.find((b) => b.id === selectedBuildingId) || WCU_MAP_BUILDINGS[0],
    [selectedBuildingId]
  );

  const startBuilding = useMemo(
    () => WCU_MAP_BUILDINGS.find((b) => b.id === startBuildingId) || WCU_MAP_BUILDINGS[0],
    [startBuildingId]
  );

  const filteredBuildings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return WCU_MAP_BUILDINGS;
    return WCU_MAP_BUILDINGS.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.zone.toLowerCase().includes(q) ||
        b.desc.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const routeInfo = useMemo(() => {
    if (!showDirections || startBuilding.id === activeBuilding.id) return null;
    const dx = activeBuilding.pos[0] - startBuilding.pos[0];
    const dz = activeBuilding.pos[2] - startBuilding.pos[2];
    const mapUnits = Math.hypot(dx, dz);
    const meters = Math.max(40, Math.round(mapUnits * 18));
    const minutes = Math.max(1, Math.round(meters / 75));
    const nsDir = dz < -2 ? 'north' : dz > 2 ? 'south' : '';
    const ewDir = dx < -2 ? 'west' : dx > 2 ? 'east' : '';
    const cardinal = [nsDir, ewDir].filter(Boolean).join('-') || 'straight ahead';

    return {
      meters,
      minutes,
      steps: [
        `Start at ${startBuilding.name} (${startBuilding.zone}).`,
        `Head ${cardinal} along the paved Central Campus Walkway.`,
        Math.abs(dz) > 6
          ? `Pass the Central Plaza junction and continue toward ${activeBuilding.zone}.`
          : `Follow the directional signage toward ${activeBuilding.zone}.`,
        `Arrive at ${activeBuilding.name} (approx. ${meters} m / ${minutes} min walk).`
      ]
    };
  }, [showDirections, startBuilding, activeBuilding]);

  useEffect(() => {
    let mounted = true;
    loadScript('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js')
      .then(() => {
        if (mounted) setThreeReady(true);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!threeReady || viewMode !== '3d' || !containerRef.current || !window.THREE) return;
    const THREE = window.THREE;
    const container = containerRef.current;
    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xe0f2fe);
    scene.fog = new THREE.Fog(0xe0f2fe, 40, 88);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 150);
    let orbitAngle = 0.65;
    let orbitPitch = 0.58;
    const orbitRadius = 34;

    const updateCamera = () => {
      camera.position.x = Math.sin(orbitAngle) * Math.cos(orbitPitch) * orbitRadius;
      camera.position.y = Math.sin(orbitPitch) * orbitRadius;
      camera.position.z = Math.cos(orbitAngle) * Math.cos(orbitPitch) * orbitRadius;
      camera.lookAt(0, 1, -2);
    };
    updateCamera();

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.78));
    const sun = new THREE.DirectionalLight(0xfffbeb, 0.8);
    sun.position.set(18, 28, 16);
    sun.castShadow = true;
    scene.add(sun);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(70, 70),
      new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.95 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const roadMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.9 });
    const mainRoad = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 34), roadMat);
    mainRoad.position.set(0, 0.04, -1);
    scene.add(mainRoad);
    const crossRoad = new THREE.Mesh(new THREE.BoxGeometry(28, 0.08, 2.8), roadMat);
    crossRoad.position.set(0, 0.04, -4);
    scene.add(crossRoad);

    WCU_MAP_BUILDINGS.forEach((b) => {
      const isSelected = b.id === selectedBuildingId;
      const isStart = showDirections && b.id === startBuildingId && b.id !== selectedBuildingId;
      const mat = new THREE.MeshStandardMaterial({
        color: isSelected ? 0xd97706 : isStart ? 0x0284c7 : b.color,
        roughness: 0.45,
        metalness: 0.1
      });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(b.size[0], b.size[1], b.size[2]), mat);
      mesh.position.set(b.pos[0], b.size[1] / 2, b.pos[2]);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);

      if (b.id === 'gate') {
        const canopy = new THREE.Mesh(
          new THREE.BoxGeometry(8.5, 0.45, 3.2),
          new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
        );
        canopy.position.set(b.pos[0], b.size[1] + 0.3, b.pos[2]);
        canopy.rotation.z = 0.22;
        scene.add(canopy);
      }
    });

    if (showDirections && startBuildingId !== selectedBuildingId) {
      const sB = WCU_MAP_BUILDINGS.find((b) => b.id === startBuildingId);
      const eB = WCU_MAP_BUILDINGS.find((b) => b.id === selectedBuildingId);
      if (sB && eB) {
        const points = [
          new THREE.Vector3(sB.pos[0], 0.35, sB.pos[2]),
          new THREE.Vector3(0, 0.35, sB.pos[2]),
          new THREE.Vector3(0, 0.35, eB.pos[2]),
          new THREE.Vector3(eB.pos[0], 0.35, eB.pos[2])
        ];
        const routeGeo = new THREE.BufferGeometry().setFromPoints(points);
        const routeMat = new THREE.LineBasicMaterial({ color: 0xd97706, linewidth: 3 });
        scene.add(new THREE.Line(routeGeo, routeMat));

        const startPin = new THREE.Mesh(
          new THREE.SphereGeometry(0.65, 12, 12),
          new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x075985 })
        );
        startPin.position.set(sB.pos[0], sB.size[1] + 1.2, sB.pos[2]);
        scene.add(startPin);

        const endPin = new THREE.Mesh(
          new THREE.ConeGeometry(0.65, 1.4, 8),
          new THREE.MeshStandardMaterial({ color: 0xd97706, emissive: 0x92400e })
        );
        endPin.position.set(eB.pos[0], eB.size[1] + 1.4, eB.pos[2]);
        endPin.rotation.x = Math.PI;
        scene.add(endPin);
      }
    }

    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78716c });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x64748b });
    [
      [-5, 10], [5, 10], [-14, 4], [14, -4], [-6, -15], [13, -15], [12, 8], [-15, -14]
    ].forEach(([tx, tz]) => {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 1.4, 6), trunkMat);
      trunk.position.set(tx, 0.7, tz);
      scene.add(trunk);
      const crown = new THREE.Mesh(new THREE.SphereGeometry(0.95, 8, 8), leafMat);
      crown.position.set(tx, 2.0, tz);
      scene.add(crown);
    });

    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    const onDown = (e) => {
      dragging = true;
      const pt = e.touches ? e.touches[0] : e;
      lastX = pt.clientX;
      lastY = pt.clientY;
    };
    const onMove = (e) => {
      if (!dragging) return;
      const pt = e.touches ? e.touches[0] : e;
      orbitAngle -= (pt.clientX - lastX) * 0.008;
      orbitPitch = Math.max(0.22, Math.min(1.3, orbitPitch + (pt.clientY - lastY) * 0.006));
      lastX = pt.clientX;
      lastY = pt.clientY;
      updateCamera();
    };
    const onUp = () => { dragging = false; };

    const dom = renderer.domElement;
    dom.addEventListener('mousedown', onDown);
    dom.addEventListener('touchstart', onDown, { passive: true });
    window.addEventListener('mousemove', onMove);
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchend', onUp);

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!dragging) {
        orbitAngle += 0.0018;
        updateCamera();
      }
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      dom.removeEventListener('mousedown', onDown);
      dom.removeEventListener('touchstart', onDown);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchend', onUp);
      renderer.dispose();
    };
  }, [threeReady, viewMode, selectedBuildingId, startBuildingId, showDirections]);

  return (
    <main className="bg-stone-50 text-slate-900 min-h-screen pb-16">
      <section className="bg-slate-900 text-white py-10 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-300">
              Hossana Main Campus • Interactive Guide
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold mt-1">
              Wachemo University 3D Campus Map
            </h1>
            <p className="text-sm text-slate-300 mt-1 max-w-2xl">
              Search any campus building, inspect real photos, and get instant walking directions with a highlighted 3D path.
            </p>
          </div>
          <div className="flex items-center bg-slate-800 p-1 rounded-xl border border-slate-700">
            <button
              onClick={() => setViewMode('3d')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                viewMode === '3d' ? 'bg-sky-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              3D Model View
            </button>
            <button
              onClick={() => setViewMode('photo')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                viewMode === 'photo' ? 'bg-sky-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Real Photo View
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white border border-stone-200 rounded-2xl p-3 shadow-sm flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any building, zone, or service (e.g. Library, Cafeteria, Dorm)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-xs font-bold text-slate-700 transition"
              >
                Clear
              </button>
            )}
          </div>

          <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-sm">
            {viewMode === '3d' ? (
              <div className="relative h-[420px] sm:h-[480px] w-full bg-sky-100">
                <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] bg-slate-900/80 text-white px-3.5 py-2 rounded-xl backdrop-blur-sm pointer-events-none">
                  <span>
                    Selected: <strong className="text-amber-300">{activeBuilding.name}</strong>
                    {routeInfo ? ` • ${routeInfo.meters}m (${routeInfo.minutes} min walk)` : ''}
                  </span>
                  <span>Drag to rotate 360°</span>
                </div>
              </div>
            ) : (
              <div className="relative h-[420px] sm:h-[480px] w-full bg-slate-900">
                <img
                  src={activeBuilding.img}
                  alt={activeBuilding.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950/90 to-transparent p-5 text-white">
                  <div className="text-xs font-bold uppercase tracking-wider text-sky-300">{activeBuilding.zone}</div>
                  <div className="font-serif text-2xl font-bold">{activeBuilding.name}</div>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {filteredBuildings.length > 0 ? (
              filteredBuildings.map((b) => (
                <button
                  key={b.id}
                  onClick={() => onSelectBuilding(b.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                    selectedBuildingId === b.id
                      ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                      : 'bg-white text-slate-700 border-stone-200 hover:border-sky-600'
                  }`}
                >
                  {b.name}
                </button>
              ))
            ) : (
              <p className="text-xs text-slate-500 py-2">No campus places matched "{searchQuery}".</p>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-sm">
            <img
              src={activeBuilding.img}
              alt={activeBuilding.name}
              className="w-full h-44 object-cover"
            />
            <div className="p-5 space-y-3">
              <div className="inline-block px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200 text-[11px] font-bold">
                {activeBuilding.zone}
              </div>
              <h2 className="font-serif text-2xl font-bold text-slate-900">{activeBuilding.name}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{activeBuilding.desc}</p>
              <div className="pt-3 border-t border-stone-100 text-xs text-slate-600 flex items-center gap-2">
                <Clock className="w-4 h-4 text-sky-700 shrink-0" />
                <span>{activeBuilding.hours}</span>
              </div>

              <div className="pt-3 border-t border-stone-100 space-y-2.5">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Get Walking Directions From:
                </label>
                <select
                  value={startBuildingId}
                  onChange={(e) => setStartBuildingId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-600"
                >
                  {WCU_MAP_BUILDINGS.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => {
                    setShowDirections((prev) => !prev);
                    if (viewMode !== '3d') setViewMode('3d');
                  }}
                  className={`w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition ${
                    showDirections
                      ? 'bg-amber-600 hover:bg-amber-700 text-white'
                      : 'bg-sky-700 hover:bg-sky-800 text-white'
                  }`}
                >
                  <Navigation className="w-3.5 h-3.5" />
                  {showDirections ? 'Hide 3D Route & Directions' : 'Show Walking Directions on 3D Map'}
                </button>

                {routeInfo && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-amber-900">
                      <span>{routeInfo.minutes} min walk</span>
                      <span>{routeInfo.meters} meters</span>
                    </div>
                    <ol className="list-decimal list-inside space-y-1 text-[11px] text-slate-700 leading-relaxed">
                      {routeInfo.steps.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>

              <button
                onClick={() => onNavigate('report')}
                className="w-full mt-2 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition"
              >
                Report Issue at This Building
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

// ============================================================================
// MAIN APPLICATION
// ============================================================================
export default function App() {
  const [activeRoute, setActiveRoute] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedCollegeFilter, setSelectedCollegeFilter] = useState('All');
  const [selectedMapBuildingId, setSelectedMapBuildingId] = useState('gate');

  const [heroImageUrl, setHeroImageUrl] = useState(() => {
    try {
      return localStorage.getItem('wcu_hero_image_v1') || DEFAULT_HERO_IMAGE;
    } catch {
      return DEFAULT_HERO_IMAGE;
    }
  });
  const [heroInputUrl, setHeroInputUrl] = useState(heroImageUrl);

  const [toast, setToast] = useState(null);
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const [newsList, setNewsList] = useState(() => {
    try {
      const saved = localStorage.getItem('wcu_news_v1');
      return saved ? JSON.parse(saved) : INITIAL_NEWS;
    } catch {
      return INITIAL_NEWS;
    }
  });

  const [reports, setReports] = useState(() => {
    try {
      const saved = localStorage.getItem('wcu_reports_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('wcu_news_v1', JSON.stringify(newsList));
    } catch {}
  }, [newsList]);

  useEffect(() => {
    try {
      localStorage.setItem('wcu_reports_v1', JSON.stringify(reports));
    } catch {}
  }, [reports]);

  const [contactForm, setContactForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const [issueForm, setIssueForm] = useState({
    studentId: '',
    fullName: '',
    category: ISSUE_CATEGORIES[0],
    location: '',
    urgency: 'Medium',
    description: ''
  });

  const [adminAuthenticated, setAdminAuthenticated] = useState(false);
  const [adminTab, setAdminTab] = useState('reports');
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [storedPinHash, setStoredPinHash] = useState(() => {
    return localStorage.getItem('wcu_admin_pin_hash') || '';
  });

  const [newNews, setNewNews] = useState({ title: '', category: 'Announcements', summary: '' });
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');

  const handleAdminUnlock = async (e) => {
    e.preventDefault();
    setPinError('');
    const defaultHash = await hashPin('WCU#Admin2026!');
    const activeHash = storedPinHash || defaultHash;
    const inputHash = await hashPin(pinInput.trim());

    if (inputHash === activeHash) {
      setAdminAuthenticated(true);
      setPinInput('');
      showToast('Admin Portal unlocked securely.');
    } else {
      setPinError('Incorrect Admin PIN. Default is WCU#Admin2026!');
    }
  };

  const handleSaveNewPin = async (e) => {
    e.preventDefault();
    if (newPin.length < 6) {
      showToast('PIN must be at least 6 characters.', 'error');
      return;
    }
    if (newPin !== confirmPin) {
      showToast('PIN confirmation does not match.', 'error');
      return;
    }
    const newHash = await hashPin(newPin);
    setStoredPinHash(newHash);
    localStorage.setItem('wcu_admin_pin_hash', newHash);
    setNewPin('');
    setConfirmPin('');
    showToast('Admin PIN updated and encrypted with SHA-256.');
  };

  const handleSaveHeroImage = (e) => {
    e.preventDefault();
    const trimmed = heroInputUrl.trim();
    if (!trimmed) {
      showToast('Please enter a valid image URL.', 'error');
      return;
    }
    setHeroImageUrl(trimmed);
    try {
      localStorage.setItem('wcu_hero_image_v1', trimmed);
    } catch {}
    showToast('Campus hero photo updated!');
  };

  const handleSubmitIssue = (e) => {
    e.preventDefault();
    if (!issueForm.studentId.trim() || !issueForm.fullName.trim() || !issueForm.description.trim()) {
      showToast('Please enter your University ID, Name, and Issue Description.', 'error');
      return;
    }
    const newReport = {
      id: `RPT-${Date.now().toString().slice(-6)}`,
      ...issueForm,
      status: 'Open',
      createdAt: new Date().toLocaleString()
    };
    setReports((prev) => [newReport, ...prev]);
    setIssueForm({
      studentId: '',
      fullName: '',
      category: ISSUE_CATEGORIES[0],
      location: '',
      urgency: 'Medium',
      description: ''
    });
    showToast(`Issue submitted (${newReport.id}). Campus admin has been notified.`);
  };

  const handleUpdateReportStatus = (id, status) => {
    setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    showToast(`Report ${id} marked as ${status}.`);
  };

  const handleDeleteReport = (id) => {
    setReports((prev) => prev.filter((r) => r.id !== id));
    showToast('Report deleted.');
  };

  const handlePublishNews = (e) => {
    e.preventDefault();
    if (!newNews.title.trim() || !newNews.summary.trim()) {
      showToast('Title and summary are required.', 'error');
      return;
    }
    const item = {
      id: `n-${Date.now()}`,
      title: newNews.title.trim(),
      category: newNews.category,
      summary: newNews.summary.trim(),
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    };
    setNewsList((prev) => [item, ...prev]);
    setNewNews({ title: '', category: 'Announcements', summary: '' });
    showToast('News article published to website.');
  };

  const handleDeleteNews = (id) => {
    setNewsList((prev) => prev.filter((n) => n.id !== id));
    showToast('News article removed.');
  };

  const navigate = (route) => {
    setActiveRoute(route);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-slate-900 font-sans">
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-5 py-3 rounded-xl shadow-xl text-sm font-semibold flex items-center gap-2 ${
            toast.type === 'error' ? 'bg-rose-700 text-white' : 'bg-slate-900 text-white'
          }`}
        >
          {toast.type === 'error' ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4 text-sky-400" />}
          {toast.message}
        </div>
      )}

      {/* Top Official Utility Bar */}
      <div className="bg-slate-900 text-slate-200 text-[11px] border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-8 flex items-center justify-between gap-2">
          <div className="truncate font-medium">
            "{WCU_OFFICIAL_INFO.mottoEn}" <span className="hidden sm:inline text-sky-300/90">• {WCU_OFFICIAL_INFO.mottoAm}</span>
          </div>
          <div className="hidden md:flex items-center gap-4 shrink-0">
            <a href={`mailto:${WCU_OFFICIAL_INFO.emails.general}`} className="hover:text-white">{WCU_OFFICIAL_INFO.emails.general}</a>
            <a href={`mailto:${WCU_OFFICIAL_INFO.emails.registrar}`} className="hover:text-white">Registrar</a>
            <a href={`mailto:${WCU_OFFICIAL_INFO.emails.ict}`} className="hover:text-white">ICT Directorate</a>
          </div>
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-stone-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            onClick={() => navigate('home')}
            className="flex items-center gap-3 text-left shrink-0"
          >
            <WachemoGateLogo className="w-10 h-10 shrink-0" />
            <div>
              <div className="font-serif font-bold text-slate-900 text-base sm:text-lg leading-tight">
                Wachemo University
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-sky-700">
                Hossana • A Place of Peace & Learning
              </div>
            </div>
          </button>

          <nav className="hidden lg:flex items-center gap-1">
            {[
              { id: 'home', label: 'Home' },
              { id: 'about', label: 'About' },
              { id: 'academics', label: 'Academics' },
              { id: 'map', label: 'Campus Map' },
              { id: 'admissions', label: 'Admissions' },
              { id: 'news', label: 'News' },
              { id: 'report', label: 'Report Issue' },
              { id: 'contact', label: 'Contact' }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => navigate(item.id)}
                className={`px-3 py-2 rounded-lg text-xs font-bold transition ${
                  activeRoute === item.id
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:bg-sky-50 hover:text-sky-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('admin')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-xs font-bold transition"
            >
              <Shield className="w-3.5 h-3.5" />
              Staff Login
            </button>
            <button
              onClick={() => setMobileMenuOpen((p) => !p)}
              className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-stone-100"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-stone-200 px-4 py-3 space-y-1 shadow-lg">
            {[
              { id: 'home', label: 'Home', icon: Home },
              { id: 'about', label: 'About WCU', icon: Building2 },
              { id: 'academics', label: 'Academics', icon: GraduationCap },
              { id: 'map', label: '3D Campus Map', icon: MapPin },
              { id: 'admissions', label: 'Admissions', icon: BookOpen },
              { id: 'news', label: 'News & Events', icon: Newspaper },
              { id: 'report', label: 'Report Issue', icon: MessageSquareWarning },
              { id: 'contact', label: 'Contact', icon: Phone },
              { id: 'admin', label: 'Staff / Admin Login', icon: Shield }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition ${
                    activeRoute === item.id
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-700 hover:bg-stone-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* ==================================================================== */}
      {/* VIEW: HOME PAGE                                                      */}
      {/* ==================================================================== */}
      {activeRoute === 'home' && (
        <main className="flex-1">
          <section className="relative bg-slate-900 text-white overflow-hidden">
            <img
              src={heroImageUrl}
              alt="Wachemo University Main Campus"
              className="absolute inset-0 w-full h-full object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/85 to-slate-900/35" />
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-24 sm:py-32">
              <div className="max-w-2xl space-y-5">
                <span className="inline-block px-3.5 py-1 rounded-full bg-sky-500/20 border border-sky-400/40 text-sky-200 text-xs font-bold uppercase tracking-wider">
                  Est. {WCU_OFFICIAL_INFO.established} • Hossana, Central Ethiopia
                </span>
                <h1 className="font-serif text-4xl sm:text-5xl font-bold leading-tight">
                  Wachemo University
                </h1>
                <p className="text-sm sm:text-base font-medium text-amber-200 italic">
                  "{WCU_OFFICIAL_INFO.mottoEn}" — {WCU_OFFICIAL_INFO.mottoAm}
                </p>
                <p className="text-base text-slate-200 leading-relaxed">
                  A serene, welcoming center of harmony, peace, and academic excellence. Serving {WCU_OFFICIAL_INFO.currentStudents} students across {WCU_OFFICIAL_INFO.collegesCount} colleges, Durame Campus, and Nigist Eleni Mohammed Memorial Teaching Hospital.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    onClick={() => navigate('admissions')}
                    className="px-6 py-3 rounded-lg bg-white hover:bg-stone-100 text-slate-900 font-bold text-sm shadow transition"
                  >
                    Admissions
                  </button>
                  <button
                    onClick={() => navigate('map')}
                    className="px-6 py-3 rounded-lg bg-sky-700 hover:bg-sky-600 text-white font-bold text-sm border border-sky-400/40 shadow transition"
                  >
                    3D Campus Map
                  </button>
                  <button
                    onClick={() => navigate('report')}
                    className="px-6 py-3 rounded-lg bg-transparent hover:bg-white/10 border border-white/60 text-white font-semibold text-sm transition"
                  >
                    Report Campus Issue
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Key Stats Strip */}
          <section className="bg-white border-b border-stone-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              {[
                { val: '30,000+', lbl: 'Active Students' },
                { val: '7', lbl: 'Official Colleges' },
                { val: '73 / 73', lbl: 'UG & PG Programs' },
                { val: '5', lbl: 'Regional Centers' }
              ].map((stat) => (
                <div key={stat.lbl}>
                  <div className="font-serif text-3xl font-bold text-slate-900">{stat.val}</div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-sky-700 mt-1">{stat.lbl}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Quick Campus Services */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-8">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="font-serif text-3xl font-bold text-slate-900">Campus Portals & Services</h2>
              <p className="text-sm text-slate-600 mt-2">
                Direct access to academic directories, interactive campus navigation, and online issue reporting.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <button
                onClick={() => navigate('map')}
                className="text-left bg-white border border-stone-200 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-sky-600 transition group"
              >
                <MapPin className="w-8 h-8 text-sky-700 mb-3" />
                <h3 className="font-serif text-xl font-bold group-hover:text-sky-900">3D Campus Map</h3>
                <p className="text-sm text-slate-600 mt-1">
                  Explore buildings in 3D, view real photos, and get walking directions from any gate or hall.
                </p>
              </button>
              <button
                onClick={() => navigate('academics')}
                className="text-left bg-white border border-stone-200 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-sky-600 transition group"
              >
                <GraduationCap className="w-8 h-8 text-amber-700 mb-3" />
                <h3 className="font-serif text-xl font-bold group-hover:text-sky-900">Colleges & Programs</h3>
                <p className="text-sm text-slate-600 mt-1">
                  Browse undergraduate and postgraduate degree offerings across all 7 colleges.
                </p>
              </button>
              <button
                onClick={() => navigate('report')}
                className="text-left bg-white border border-stone-200 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-sky-600 transition group"
              >
                <MessageSquareWarning className="w-8 h-8 text-rose-700 mb-3" />
                <h3 className="font-serif text-xl font-bold group-hover:text-sky-900">Report Campus Issue</h3>
                <p className="text-sm text-slate-600 mt-1">
                  Submit dormitory, cafeteria, water, Wi-Fi, or security issues directly to administration.
                </p>
              </button>
            </div>
          </section>

          {/* Latest News Preview */}
          <section className="bg-stone-100 border-t border-stone-200 py-14">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">Latest News & Announcements</h2>
                <button
                  onClick={() => navigate('news')}
                  className="text-xs font-bold text-sky-800 hover:underline flex items-center gap-1"
                >
                  View All <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {newsList.slice(0, 3).map((item) => (
                  <article key={item.id} className="bg-white border border-stone-200 rounded-2xl p-5 shadow-sm flex flex-col">
                    <div className="flex items-center justify-between text-[11px] font-bold mb-2">
                      <span className="text-sky-700 uppercase tracking-wider">{item.category}</span>
                      <span className="text-slate-400">{item.date}</span>
                    </div>
                    <h3 className="font-serif text-lg font-bold text-slate-900 leading-snug">{item.title}</h3>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed flex-1">{item.summary}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        </main>
      )}

      {/* ==================================================================== */}
      {/* VIEW: INTERACTIVE 3D & REAL-PHOTO CAMPUS MAP                         */}
      {/* ==================================================================== */}
      {activeRoute === 'map' && (
        <WachemoCampusMap3D
          selectedBuildingId={selectedMapBuildingId}
          onSelectBuilding={setSelectedMapBuildingId}
          onNavigate={navigate}
        />
      )}

      {/* ==================================================================== */}
      {/* VIEW: ABOUT WACHEMO UNIVERSITY                                       */}
      {/* ==================================================================== */}
      {activeRoute === 'about' && (
        <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-10">
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-widest text-sky-700">About Our Institution</p>
            <h1 className="font-serif text-4xl font-bold text-slate-900">Wachemo University (WCU)</h1>
            <p className="text-slate-700 leading-relaxed max-w-3xl">
              Wachemo University commenced operations in {WCU_OFFICIAL_INFO.established}, admitting {WCU_OFFICIAL_INFO.initialStudents} students across 12 departments under 4 colleges. Today, it serves over {WCU_OFFICIAL_INFO.currentStudents} students in regular and continuing education programs across {WCU_OFFICIAL_INFO.departments} departments and {WCU_OFFICIAL_INFO.collegesCount} colleges, alongside {WCU_OFFICIAL_INFO.branchCampus} and {WCU_OFFICIAL_INFO.hospital}.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm space-y-2">
              <h2 className="font-serif text-2xl font-bold text-slate-900">2030 Vision</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{WCU_OFFICIAL_INFO.vision}</p>
            </div>
            <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm space-y-3">
              <h2 className="font-serif text-2xl font-bold text-slate-900">Future Focus Areas</h2>
              <div className="flex flex-wrap gap-2">
                {WCU_OFFICIAL_INFO.focusAreas.map((area) => (
                  <span key={area} className="px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-sky-900 text-xs font-bold">
                    {area}
                  </span>
                ))}
              </div>
              <p className="text-xs text-slate-500 pt-1">
                Centers: {WCU_OFFICIAL_INFO.centers.join(' • ')}
              </p>
            </div>
          </div>
          <div className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-slate-900">University Leadership</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {WCU_OFFICIAL_INFO.leadership.map((leader) => (
                <div key={leader.name} className="bg-white border border-stone-200 rounded-2xl p-5 shadow-sm">
                  <div className="font-serif font-bold text-slate-900">{leader.name}</div>
                  <div className="text-xs text-sky-800 font-semibold mt-1">{leader.role}</div>
                </div>
              ))}
            </div>
          </div>
        </main>
      )}

      {/* ==================================================================== */}
      {/* VIEW: ACADEMICS & COLLEGES                                           */}
      {/* ==================================================================== */}
      {activeRoute === 'academics' && (
        <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-sky-700">Academic Directory</p>
              <h1 className="font-serif text-4xl font-bold text-slate-900">Colleges & Programs</h1>
            </div>
            <div className="flex flex-wrap gap-2">
              {['All', 'Engineering', 'Science', 'Health', 'Agriculture', 'Business', 'Social', 'Education'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCollegeFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                    selectedCollegeFilter === cat
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-stone-200 hover:border-sky-600'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {WCU_COLLEGES.filter((c) => selectedCollegeFilter === 'All' || c.category === selectedCollegeFilter).map((col) => (
              <div key={col.name} className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-sky-700">{col.category}</span>
                  <span className="text-xs font-semibold text-slate-500">{col.students} students</span>
                </div>
                <h2 className="font-serif text-xl font-bold text-slate-900">{col.name}</h2>
                <ul className="space-y-1 text-sm text-slate-600">
                  {col.programs.map((p) => (
                    <li key={p} className="flex items-center gap-2">
                      <ChevronRight className="w-3.5 h-3.5 text-sky-700" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </main>
      )}

      {/* ==================================================================== */}
      {/* VIEW: ADMISSIONS                                                     */}
      {/* ==================================================================== */}
      {activeRoute === 'admissions' && (
        <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-sky-700">Join Wachemo University</p>
            <h1 className="font-serif text-4xl font-bold text-slate-900 mt-1">Admissions & Enrollment</h1>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { step: '01', title: 'Check Eligibility', desc: 'Meet Ministry of Education placement criteria or postgraduate entrance requirements.' },
              { step: '02', title: 'Prepare Documents', desc: 'Original Grade 12 transcript, national ID, 4 passport photos, and placement slip.' },
              { step: '03', title: 'Register on Campus', desc: 'Complete biometric ID enrollment and receive your dorm and cafeteria smart card.' }
            ].map((s) => (
              <div key={s.step} className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm space-y-2">
                <div className="text-2xl font-serif font-bold text-amber-600">{s.step}</div>
                <h3 className="font-serif text-lg font-bold text-slate-900">{s.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </main>
      )}

      {/* ==================================================================== */}
      {/* VIEW: NEWS & EVENTS                                                  */}
      {/* ==================================================================== */}
      {activeRoute === 'news' && (
        <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-sky-700">Campus Updates</p>
            <h1 className="font-serif text-4xl font-bold text-slate-900 mt-1">News & Announcements</h1>
          </div>
          <div className="space-y-4">
            {newsList.map((item) => (
              <article key={item.id} className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200">
                    {item.category}
                  </span>
                  <span className="text-slate-400">{item.date}</span>
                </div>
                <h2 className="font-serif text-2xl font-bold text-slate-900">{item.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{item.summary}</p>
              </article>
            ))}
          </div>
        </main>
      )}

      {/* ==================================================================== */}
      {/* VIEW: CAMPUS ISSUE REPORTING PORTAL                                  */}
      {/* ==================================================================== */}
      {activeRoute === 'report' && (
        <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-rose-700">Student & Staff Feedback</p>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 mt-1">Report a Campus Issue</h1>
            <p className="text-sm text-slate-600 mt-1">
              Submit any issue happening across Wachemo University. Your University ID is required so campus administration can follow up.
            </p>
          </div>
          <form onSubmit={handleSubmitIssue} className="bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">University ID *</label>
                <input
                  type="text"
                  required
                  value={issueForm.studentId}
                  onChange={(e) => setIssueForm({ ...issueForm, studentId: e.target.value })}
                  placeholder="e.g. WCU1501234"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={issueForm.fullName}
                  onChange={(e) => setIssueForm({ ...issueForm, fullName: e.target.value })}
                  placeholder="Enter your full name"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Issue Category</label>
                <select
                  value={issueForm.category}
                  onChange={(e) => setIssueForm({ ...issueForm, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-600"
                >
                  {ISSUE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Urgency Level</label>
                <select
                  value={issueForm.urgency}
                  onChange={(e) => setIssueForm({ ...issueForm, urgency: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-600"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Emergency">Emergency</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Location / Building / Room</label>
              <input
                type="text"
                value={issueForm.location}
                onChange={(e) => setIssueForm({ ...issueForm, location: e.target.value })}
                placeholder="e.g. Dorm Block 4, Room 203"
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Describe the Issue *</label>
              <textarea
                rows={4}
                required
                value={issueForm.description}
                onChange={(e) => setIssueForm({ ...issueForm, description: e.target.value })}
                placeholder="Provide clear details so administration can resolve it quickly..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm flex items-center justify-center gap-2 transition"
            >
              <Send className="w-4 h-4" />
              Submit Issue Report
            </button>
          </form>
        </main>
      )}

      {/* ==================================================================== */}
      {/* VIEW: CONTACT                                                        */}
      {/* ==================================================================== */}
      {activeRoute === 'contact' && (
        <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-sky-700">Get In Touch</p>
            <h1 className="font-serif text-4xl font-bold text-slate-900">Contact WCU</h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Reach out to our main campus administration in Hossana for academic, admissions, or partnership inquiries.
            </p>
            <div className="space-y-3 pt-2 text-sm text-slate-700">
              <div className="flex items-center gap-3"><MapPin className="w-4 h-4 text-sky-700" /> P.O. Box 667, Hossana, Central Ethiopia</div>
              <div className="flex items-center gap-3"><Mail className="w-4 h-4 text-sky-700" /> General: {WCU_OFFICIAL_INFO.emails.general}</div>
              <div className="flex items-center gap-3"><Mail className="w-4 h-4 text-sky-700" /> Registrar: {WCU_OFFICIAL_INFO.emails.registrar}</div>
              <div className="flex items-center gap-3"><Mail className="w-4 h-4 text-sky-700" /> ICT Directorate: {WCU_OFFICIAL_INFO.emails.ict}</div>
              <div className="flex items-center gap-3"><Globe className="w-4 h-4 text-sky-700" /> www.wcu.edu.et</div>
            </div>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setContactSubmitted(true);
              setContactForm({ name: '', email: '', subject: '', message: '' });
              showToast('Your message has been sent.');
            }}
            className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm space-y-4"
          >
            {contactSubmitted && (
              <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 text-xs font-bold">
                Thank you! We received your message.
              </div>
            )}
            <input
              type="text"
              required
              placeholder="Your Name"
              value={contactForm.name}
              onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm"
            />
            <input
              type="email"
              required
              placeholder="Your Email"
              value={contactForm.email}
              onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Subject"
              value={contactForm.subject}
              onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm"
            />
            <textarea
              rows={4}
              required
              placeholder="Message..."
              value={contactForm.message}
              onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition"
            >
              Send Message
            </button>
          </form>
        </main>
      )}

      {/* ==================================================================== */}
      {/* VIEW: ADMIN PORTAL (SHA-256 PIN LOCKED)                              */}
      {/* ==================================================================== */}
      {activeRoute === 'admin' && (
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-12">
          {!adminAuthenticated ? (
            <div className="max-w-md mx-auto bg-white border border-stone-200 rounded-2xl p-8 shadow-sm space-y-5 text-center">
              <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center mx-auto">
                <Lock className="w-6 h-6" />
              </div>
              <div>
                <h1 className="font-serif text-2xl font-bold text-slate-900">Staff & Admin Portal</h1>
                <p className="text-xs text-slate-500 mt-1">
                  Enter your encrypted Administrator PIN to access Issue Reports, Website CMS, and Campus Photo Settings.
                </p>
              </div>
              <form onSubmit={handleAdminUnlock} className="space-y-3 text-left">
                <input
                  type="password"
                  required
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Enter Admin PIN..."
                  className="w-full px-4 py-3 rounded-xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
                {pinError && <p className="text-xs text-rose-600 font-semibold">{pinError}</p>}
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition"
                >
                  Unlock Admin Portal
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-serif text-3xl font-bold text-slate-900">WCU Admin Control Panel</h1>
                  <p className="text-xs text-slate-500">Manage campus issue reports, website news, hero photo, and security PIN.</p>
                </div>
                <button
                  onClick={() => setAdminAuthenticated(false)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-200 hover:bg-stone-300 text-xs font-bold text-slate-800 transition"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Lock Portal
                </button>
              </div>

              <div className="flex flex-wrap gap-2 border-b border-stone-200 pb-3">
                {[
                  { id: 'reports', label: `Issue Reports (${reports.length})` },
                  { id: 'cms', label: 'Website News CMS' },
                  { id: 'security', label: 'Security & Campus Photo' }
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setAdminTab(t.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                      adminTab === t.id
                        ? 'bg-slate-900 text-white'
                        : 'bg-white border border-stone-200 text-slate-700 hover:bg-stone-50'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {adminTab === 'reports' && (
                <div className="space-y-4">
                  {reports.length === 0 ? (
                    <div className="bg-white border border-stone-200 rounded-2xl p-10 text-center text-sm text-slate-500">
                      No campus issue reports submitted yet.
                    </div>
                  ) : (
                    reports.map((r) => (
                      <div key={r.id} className="bg-white border border-stone-200 rounded-2xl p-5 shadow-sm space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-400">{r.id}</span>
                            <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-bold">
                              {r.category}
                            </span>
                            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              r.status === 'Resolved'
                                ? 'bg-sky-50 text-sky-800 border border-sky-200'
                                : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}>
                              {r.status}
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-400">{r.createdAt}</span>
                        </div>
                        <p className="text-sm text-slate-800 leading-relaxed">{r.description}</p>
                        <div className="text-xs text-slate-500 flex flex-wrap gap-4">
                          <span><strong>ID:</strong> {r.studentId}</span>
                          <span><strong>Name:</strong> {r.fullName}</span>
                          {r.location && <span><strong>Location:</strong> {r.location}</span>}
                          <span><strong>Urgency:</strong> {r.urgency}</span>
                        </div>
                        <div className="flex flex-wrap gap-2 pt-2 border-t border-stone-100">
                          <button
                            onClick={() => handleUpdateReportStatus(r.id, 'In Progress')}
                            className="px-3 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold"
                          >
                            Mark In Progress
                          </button>
                          <button
                            onClick={() => handleUpdateReportStatus(r.id, 'Resolved')}
                            className="px-3 py-1.5 rounded-lg bg-sky-100 hover:bg-sky-200 text-sky-900 text-xs font-bold"
                          >
                            Mark Resolved
                          </button>
                          <button
                            onClick={() => handleDeleteReport(r.id)}
                            className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold flex items-center gap-1 ml-auto"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {adminTab === 'cms' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <form onSubmit={handlePublishNews} className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm space-y-4">
                    <h2 className="font-serif text-xl font-bold text-slate-900">Publish New Announcement</h2>
                    <input
                      type="text"
                      required
                      value={newNews.title}
                      onChange={(e) => setNewNews({ ...newNews, title: e.target.value })}
                      placeholder="Headline title..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm"
                    />
                    <select
                      value={newNews.category}
                      onChange={(e) => setNewNews({ ...newNews, category: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm"
                    >
                      <option value="Announcements">Announcements</option>
                      <option value="Academics">Academics</option>
                      <option value="Research">Research</option>
                      <option value="Innovation">Innovation</option>
                    </select>
                    <textarea
                      rows={4}
                      required
                      value={newNews.summary}
                      onChange={(e) => setNewNews({ ...newNews, summary: e.target.value })}
                      placeholder="Article summary..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm"
                    />
                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm flex items-center justify-center gap-2"
                    >
                      <Plus className="w-4 h-4" /> Publish News
                    </button>
                  </form>
                  <div className="space-y-3">
                    {newsList.map((n) => (
                      <div key={n.id} className="bg-white border border-stone-200 rounded-2xl p-4 shadow-sm flex items-start justify-between gap-3">
                        <div>
                          <div className="text-[11px] font-bold text-sky-700">{n.category} • {n.date}</div>
                          <div className="font-serif font-bold text-slate-900">{n.title}</div>
                        </div>
                        <button
                          onClick={() => handleDeleteNews(n.id)}
                          className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {adminTab === 'security' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <form onSubmit={handleSaveNewPin} className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm space-y-4">
                    <h2 className="font-serif text-xl font-bold text-slate-900">Change Admin PIN (SHA-256)</h2>
                    <input
                      type="password"
                      required
                      value={newPin}
                      onChange={(e) => setNewPin(e.target.value)}
                      placeholder="New private PIN (min 6 chars)"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm"
                    />
                    <input
                      type="password"
                      required
                      value={confirmPin}
                      onChange={(e) => setConfirmPin(e.target.value)}
                      placeholder="Confirm new PIN"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm"
                    />
                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm"
                    >
                      Save Encrypted PIN
                    </button>
                  </form>

                  <form onSubmit={handleSaveHeroImage} className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm space-y-4">
                    <h2 className="font-serif text-xl font-bold text-slate-900">Homepage Hero Image</h2>
                    <p className="text-xs text-slate-500">
                      Paste a direct image link (ending in `.jpg` / `.png`) to use your own Wachemo University photo on the homepage.
                    </p>
                    <input
                      type="url"
                      required
                      value={heroInputUrl}
                      onChange={(e) => setHeroInputUrl(e.target.value)}
                      placeholder="https://example.com/wachemo-gate.jpg"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm"
                    />
                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-bold text-sm"
                    >
                      Update Hero Photo
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}
        </main>
      )}

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <WachemoGateLogo className="w-8 h-8" />
            <div>
              <div className="font-serif font-bold text-white text-sm">Wachemo University</div>
              <div>© {new Date().getFullYear()} Hossana, Ethiopia. All rights reserved.</div>
            </div>
          </div>
          <div className="flex flex-wrap gap-4">
            <button onClick={() => navigate('about')} className="hover:text-white">About</button>
            <button onClick={() => navigate('academics')} className="hover:text-white">Academics</button>
            <button onClick={() => navigate('map')} className="hover:text-white">Campus Map</button>
            <button onClick={() => navigate('report')} className="hover:text-white">Report Issue</button>
            <button onClick={() => navigate('contact')} className="hover:text-white">Contact</button>
            <button onClick={() => navigate('admin')} className="hover:text-sky-300 font-semibold">Staff Login</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
