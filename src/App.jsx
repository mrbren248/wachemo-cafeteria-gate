// ... existing code ...
  // Navigation State
  const [user, setUser] = useState(null);
  const [activeRoute, setActiveRoute] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedCollegeFilter, setSelectedCollegeFilter] = useState('All');
  const [selectedMapBuildingId, setSelectedMapBuildingId] = useState('gate');
  const mapMountRef = useRef(null);
  const [contactForm, setContactForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [contactSubmitted, setContactSubmitted] = useState(false);

// ... existing code ...
          {/* Desktop Navigation (Public Only — Scanner & History Restricted to Admin) */}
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
// ... existing code ...
              {[
                { id: 'home', label: 'Home', icon: Home },
                { id: 'about', label: 'About WCU', icon: Building2 },
                { id: 'academics', label: 'Academics', icon: GraduationCap },
                { id: 'map', label: '3D Campus Map', icon: MapPin },
                { id: 'admissions', label: 'Admissions', icon: BookOpen },
                { id: 'news', label: 'News & Events', icon: Newspaper },
                { id: 'report', label: 'Report Issue', icon: MessageSquareWarning },
                { id: 'contact', label: 'Contact', icon: Phone },
// ... existing code ...
                <button
                  onClick={() => setActiveRoute('admissions')}
                  className="px-6 py-3 rounded-lg bg-white hover:bg-slate-100 text-emerald-950 font-bold text-sm shadow transition"
                >
                  Admissions
                </button>
                <button
                  onClick={() => setActiveRoute('map')}
                  className="px-6 py-3 rounded-lg bg-emerald-800/90 hover:bg-emerald-700 text-white font-bold text-sm border border-emerald-400/40 shadow transition"
                >
                  3D Campus Map
                </button>
                <button
                  onClick={() => setActiveRoute('report')}
                  className="px-6 py-3 rounded-lg bg-transparent hover:bg-white/10 border border-white/60 text-white font-semibold text-sm transition"
                >
                  Report Campus Issue
                </button>
              </div>
// ... existing code ...
              <div className="flex flex-wrap gap-4">
                <button onClick={() => setActiveRoute('about')} className="hover:text-white">About</button>
                <button onClick={() => setActiveRoute('academics')} className="hover:text-white">Academics</button>
                <button onClick={() => setActiveRoute('map')} className="hover:text-white">Campus Map</button>
                <button onClick={() => setActiveRoute('report')} className="hover:text-white">Report Issue</button>
                <button onClick={() => setActiveRoute('contact')} className="hover:text-white">Contact</button>
                <button onClick={() => setActiveRoute('admin')} className="hover:text-amber-300 font-semibold">Staff Login</button>
              </div>
            </div>
          </footer>
        </main>
      )}

      {/* ==================================================================== */}
      {/* VIEW 0B: INTERACTIVE 3D & REAL-PHOTO CAMPUS MAP                      */}
      {/* ==================================================================== */}
      {activeRoute === 'map' && (
        <WachemoCampusMap3D
          selectedBuildingId={selectedMapBuildingId}
          onSelectBuilding={setSelectedMapBuildingId}
          onNavigate={setActiveRoute}
        />
      )}

      {/* ==================================================================== */}
      {/* VIEW 1: PUBLIC MOBILE SCANNER GATE (LOCKED BEHIND ADMIN AUTH)        */}
      {/* ==================================================================== */}
// ... existing code ...
// ============================================================================
// INTERACTIVE 3D & REAL-PHOTO CAMPUS MAP COMPONENT (THREE.JS)
// ============================================================================
const WCU_MAP_BUILDINGS = [
  {
    id: 'gate',
    name: 'Wachemo Main Gate',
    zone: 'South Entrance',
    hours: 'Open 24 Hours',
    color: 0x059669,
    pos: [0, 0, 14],
    size: [7, 3.2, 2.2],
    img: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=900&q=80',
    desc: 'Iconic slanted cantilevered concrete entrance arch welcoming students, faculty, and visitors to the Hossana main campus.'
  },
  {
    id: 'admin',
    name: 'Administration Building',
    zone: 'Central Plaza',
    hours: 'Mon–Fri, 8:00 AM – 5:00 PM',
    color: 0x064e3b,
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
    desc: 'Multi-story academic library with quiet reading halls, digital journals, and computer study stations.'
  },
  {
    id: 'engineering',
    name: 'Engineering & Technology Complex',
    zone: 'West Campus',
    hours: 'Mon–Sat, 7:30 AM – 8:00 PM',
    color: 0x1d4ed8,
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
    color: 0x0f766e,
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
    color: 0xbe123c,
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
    color: 0x047857,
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
    desc: 'On-campus residential halls with study lounges, water supply, and 24/7 campus security.'
  }
];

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

  // Calculate walking distance, estimated minutes, and step-by-step directions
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
    scene.background = new THREE.Color(0xe2e8f0);
    scene.fog = new THREE.Fog(0xe2e8f0, 38, 85);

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

    // Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.72));
    const sun = new THREE.DirectionalLight(0xfffbeb, 0.85);
    sun.position.set(18, 28, 16);
    sun.castShadow = true;
    scene.add(sun);

    // Campus Ground Plane
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(70, 70),
      new THREE.MeshStandardMaterial({ color: 0xdcfce7, roughness: 0.95 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Central Walkway Roads
    const roadMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.9 });
    const mainRoad = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 34), roadMat);
    mainRoad.position.set(0, 0.04, -1);
    scene.add(mainRoad);
    const crossRoad = new THREE.Mesh(new THREE.BoxGeometry(28, 0.08, 2.8), roadMat);
    crossRoad.position.set(0, 0.04, -4);
    scene.add(crossRoad);

    // Buildings
    WCU_MAP_BUILDINGS.forEach((b) => {
      const isSelected = b.id === selectedBuildingId;
      const isStart = showDirections && b.id === startBuildingId && b.id !== selectedBuildingId;
      const mat = new THREE.MeshStandardMaterial({
        color: isSelected ? 0xf59e0b : isStart ? 0x10b981 : b.color,
        roughness: 0.45,
        metalness: 0.1
      });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(b.size[0], b.size[1], b.size[2]), mat);
      mesh.position.set(b.pos[0], b.size[1] / 2, b.pos[2]);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);

      // Slanted iconic roof canopy on Main Gate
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

    // Draw 3D Glowing Walking Route when Directions are Active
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
        const routeMat = new THREE.LineBasicMaterial({ color: 0xf59e0b, linewidth: 3 });
        scene.add(new THREE.Line(routeGeo, routeMat));

        const startPin = new THREE.Mesh(
          new THREE.SphereGeometry(0.65, 12, 12),
          new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x065f46 })
        );
        startPin.position.set(sB.pos[0], sB.size[1] + 1.2, sB.pos[2]);
        scene.add(startPin);

        const endPin = new THREE.Mesh(
          new THREE.ConeGeometry(0.65, 1.4, 8),
          new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xb45309 })
        );
        endPin.position.set(eB.pos[0], eB.size[1] + 1.4, eB.pos[2]);
        endPin.rotation.x = Math.PI;
        scene.add(endPin);
      }
    }

    // Trees around campus
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d });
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

    // Mouse / Touch Drag Controls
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
    <main className="bg-slate-50 text-slate-900 min-h-screen pb-16">
      <section className="bg-emerald-950 text-white py-10 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-300">
              Hossana Main Campus • Interactive Guide
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold mt-1">
              Wachemo University 3D Campus Map
            </h1>
            <p className="text-sm text-emerald-100/90 mt-1 max-w-2xl">
              Search any campus building, inspect real photos, and get instant walking directions with a highlighted 3D path.
            </p>
          </div>
          <div className="flex items-center bg-emerald-900/70 p-1 rounded-xl border border-emerald-700">
            <button
              onClick={() => setViewMode('3d')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                viewMode === '3d' ? 'bg-amber-600 text-white' : 'text-emerald-100 hover:text-white'
              }`}
            >
              3D Model View
            </button>
            <button
              onClick={() => setViewMode('photo')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                viewMode === 'photo' ? 'bg-amber-600 text-white' : 'text-emerald-100 hover:text-white'
              }`}
            >
              Real Photo View
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Search Bar + 3D Interactive Canvas OR Real Photo */}
        <div className="lg:col-span-2 space-y-4">
          {/* Campus Place Search Bar */}
          <div className="bg-white border border-slate-200 rounded-2xl p-3 shadow-sm flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any building, zone, or service (e.g. Library, Cafeteria, Dorm)..."
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition"
              >
                Clear
              </button>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            {viewMode === '3d' ? (
              <div className="relative h-[420px] sm:h-[480px] w-full bg-slate-200">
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
                  <div className="text-xs font-bold uppercase tracking-wider text-amber-300">{activeBuilding.zone}</div>
                  <div className="font-serif text-2xl font-bold">{activeBuilding.name}</div>
                </div>
              </div>
            )}
          </div>

          {/* Building Quick-Jump Chips (Filtered by Search) */}
          <div className="flex flex-wrap gap-2">
            {filteredBuildings.length > 0 ? (
              filteredBuildings.map((b) => (
                <button
                  key={b.id}
                  onClick={() => onSelectBuilding(b.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                    selectedBuildingId === b.id
                      ? 'bg-emerald-900 text-white border-emerald-900 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-700'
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

        {/* Right: Selected Building Real Photo, Details & Walking Directions */}
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <img
              src={activeBuilding.img}
              alt={activeBuilding.name}
              className="w-full h-44 object-cover"
            />
            <div className="p-5 space-y-3">
              <div className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-bold">
                {activeBuilding.zone}
              </div>
              <h2 className="font-serif text-2xl font-bold text-slate-900">{activeBuilding.name}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{activeBuilding.desc}</p>
              <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>{activeBuilding.hours}</span>
              </div>

              {/* Walking Directions Panel */}
              <div className="pt-3 border-t border-slate-100 space-y-2.5">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Get Walking Directions From:
                </label>
                <select
                  value={startBuildingId}
                  onChange={(e) => setStartBuildingId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-700"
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
                  className={`w-full py-2.5 rounded-xl font-bold text-xs transition ${
                    showDirections
                      ? 'bg-amber-600 hover:bg-amber-700 text-white'
                      : 'bg-emerald-800 hover:bg-emerald-900 text-white'
                  }`}
                >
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
                className="w-full mt-2 py-2.5 rounded-xl bg-slate-900 hover:bg-emerald-900 text-white font-bold text-xs transition"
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

// ... existing code ...
