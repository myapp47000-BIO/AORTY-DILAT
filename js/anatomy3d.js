/* ==========================================================================
   الخباط — مجسم تشريحي ثلاثي الأبعاد تفاعلي لجسم الإنسان والأبهر البطني
   - جسم بشري شبه واقعي (رأس، جذع، أطراف) بشرة شفافة مع هيكل وأعضاء داخلية
   - محاكاة تفاعلية: نبض القلب، ضغط الدم، التنفس، مؤشر إجهاد الجدار، تدفق الدم
   - يعتمد على Three.js (محلي) — يعمل دون إنترنت، ويسقط بأمان إلى الرسم SVG
     عند غياب WebGL.
   ========================================================================== */
(function () {
  "use strict";

  const card = document.getElementById("anatomyCard");
  const viewer = document.getElementById("viewer3d");
  const canvas = document.getElementById("aortaCanvas");
  const infoEl = document.getElementById("anatomyInfo");
  const DATA = (window.KH_DATA && window.KH_DATA.anatomy) || {};
  const LANG = window.KH_LANG === "fr" ? "fr" : "ar";

  if (!card || !viewer || !canvas) return;

  const S = LANG === "fr" ? {
    badge: "Schéma anatomique interactif",
    cap: "Schéma simplifié — pas une image diagnostique",
    defaultInfo: "<h4>Modèle 3D interactif</h4>" +
      "<p>Corps humain transparent : faites-le tourner avec le doigt ou la souris, approchez avec la molette ou deux doigts, touchez les points dorés ou lancez la « Visite guidée ». " +
      "La simulation sous le modèle permet de régler le pouls et la tension artérielle et d’observer leur effet sur le sac anévrismal. Par défaut, le modèle montre un anévrisme sous-rénal de 5,2 cm ; " +
      "vous pouvez aussi changer sa taille avec le bouton « Normal/Anévrisme » ou la réglette « Mesure du diamètre » dans la section Mesure.</p>",
    hot: { thoracic: "Aorte thoracique", visceral: "Branches viscérales", infrarenal: "Zone de l’anévrisme", bifurcation: "Bifurcation iliaque", colon: "Côlon" },
    pillNormal: "Aorte normale · 2,0 cm",
    pillAneurysm: "Modèle anévrisme · 5,2 cm",
    pillCustom: (v) => "Diamètre affiché · " + String(v).replace(".", ",") + " cm",
    morphToAneurysm: "⇄ Anévrisme",
    morphToNormal: "⇄ Normal",
    morphTitleAneurysm: "Afficher un anévrisme de 5,2 cm",
    morphTitleNormal: "Afficher une aorte normale de 2,0 cm",
    pause: "⏸ Pause",
    resume: "▶ Reprendre",
    endTour: "<h4>Fin de la visite guidée</h4><p>Vous pouvez maintenant faire tourner librement le corps, zoomer, régler la simulation (pouls, tension) ou modifier la taille de l’anévrisme avec le bouton « Normal/Anévrisme » ou la réglette de mesure du diamètre.</p>",
    stations: [
      { title: "1 · Aorte thoracique descendante", text: "L’aorte descend devant les vertèbres thoraciques puis traverse le diaphragme pour devenir l’aorte abdominale. Ses battements sont proches de l’œsophage et de l’estomac, d’où parfois une sensation de « battements » en haut de l’abdomen." },
      { title: "2 · Branches viscérales", text: "De l’aorte partent les artères de l’estomac, du foie, de la rate et de l’intestin, puis les deux artères rénales. Un anévrisme volumineux peut comprimer l’estomac et le duodénum et provoquer une satiété précoce ou des nausées." },
      { title: "3 · Zone sous-rénale", text: "Plus de 90 % des anévrismes de l’aorte se développent ici, sous les artères rénales. Le diamètre normal est de 1,5 à 2,0 cm ; à partir de 3,0 cm, on parle d’anévrisme nécessitant une surveillance." },
      { title: "4 · Le sac anévrismal bat", text: "La faiblesse de la paroi aortique la laisse se dilater à chaque contraction du cœur. Remarquez la couleur rouge : plus le diamètre augmente, plus le risque de rupture augmente ; le seuil d’intervention est généralement évalué à 5,5 cm chez l’homme et 5,0 cm chez la femme." },
      { title: "5 · Bifurcation iliaque", text: "Au niveau de la quatrième vertèbre lombaire, l’aorte se divise en deux artères iliaques. L’état de cette bifurcation et des artères pelviennes détermine s’il est possible de poser une endoprothèse (EVAR) ou si la chirurgie ouverte est préférable." },
      { title: "6 · Côlon et gaz", text: "Le côlon passe devant l’aorte. Les ballonnements et les gaz peuvent appuyer sur les tissus et transmettre les battements à la paroi abdominale, ce qui donne une sensation de « battements » même sans anévrisme." }
    ],
    sim: {
      bpm: (v) => String(v).replace(".", ",") + " batt./min",
      mmhg: (v) => String(v).replace(".", ",") + " mmHg",
      stressLow: "Faible",
      stressMid: "Modéré",
      stressHigh: "Élevé",
      notes: {
        low: "Contrainte estimée faible sur la paroi de l’aorte. Gardez une tension artérielle saine et faites suivre le diamètre par votre médecin.",
        mid: "La contrainte sur la paroi augmente avec le diamètre et la tension artérielle ; une surveillance médicale reste nécessaire.",
        high: "Un diamètre élevé et/ou une tension forte augmentent la contrainte sur la paroi et le risque de complication. Priorité : contrôler la tension et arrêter de fumer."
      }
    }
  } : {
    badge: "مخطط تشريحي تفاعلي",
    cap: "رسم تخطيطي مبسّط — ليس صورة تشخيصية",
    defaultInfo: "<h4>مجسم ثلاثي الأبعاد تفاعلي</h4>" +
      "<p>جسم إنسان شفاف: اسحبه لتدويره، وقرّب بعجلة الفأرة أو بإصبعين، واضغط النقاط الذهبية لمعرفة دور كل جزء، أو شغّل «الجولة الموجّهة». " +
      "استخدم المحاكاة أسفل المجسم لضبط النبض وضغط الدم ومشاهدة أثرهما على كيس التمدد. النموذج الافتراضي يعرض تمدداً تحت الكلوي بقطر 5.2 سم، " +
      "ويمكن تغيير حجمه من زر «طبيعي/تمدد» أو من مؤشر «مقياس القطر» في قسم القياس.</p>",
    hot: { thoracic: "الأبهر الصدري", visceral: "الفروع الحشوية", infrarenal: "منطقة التمدد", bifurcation: "التشعب الحرقفي", colon: "القولون" },
    pillNormal: "أبهر طبيعي · 2.0 سم",
    pillAneurysm: "نموذج تمدد · 5.2 سم",
    pillCustom: (v) => "القطر المعروض · " + v + " سم",
    morphToAneurysm: "⇄ تمدد",
    morphToNormal: "⇄ طبيعي",
    morphTitleAneurysm: "اعرض كيس تمدد 5.2 سم",
    morphTitleNormal: "اعرض أبهراً طبيعياً 2.0 سم",
    pause: "⏸ إيقاف مؤقت",
    resume: "▶ متابعة",
    endTour: "<h4>انتهت الجولة الموجّهة</h4><p>يمكنك الآن سحب الجسم بحرية أو تقريبه، وضبط المحاكاة (النبض والضغط)، أو تغيير حجم التمدد من زر «طبيعي/تمدد» أو من مؤشر مقياس القطر في قسم القياس.</p>",
    stations: [
      { title: "1 · الأبهر الصدري النازل", text: "ينزل الأبهر أمام الفقرات الصدرية ثم يخترق الحجاب الحاجز ليصبح الأبهر البطني. نبضه هنا قريب من المريء والمعدة، ولهذا قد يُحسّ «الخباط» في أعلى البطن." },
      { title: "2 · الفروع الحشوية", text: "تتفرّع من الأبهر شرايين المعدة والكبد والطحال والأمعاء، ثم الشريانان الكلويان. التمدد الكبير هنا قد يضغط على المعدة والاثني عشر فيسبب شبعاً مبكراً أو غثياناً." },
      { title: "3 · منطقة ما تحت الكليتين", text: "أكثر من 90% من تمددات الأبهر تحدث هنا، تحت مستوى الشريانين الكليويين. القطر الطبيعي 1.5–2.0 سم، ويُعتبر 3.0 سم فأكثر تمدداً مرضياً يحتاج متابعة." },
      { title: "4 · كيس التمدد ينبض", text: "ضعف جدار الأبهر يجعله يتمدد مع كل انقباض للقلب. لاحظ الاحمرار: كلما زاد القطر زاد خطر التمزق؛ وتُقيَّم عتبة التدخل عادة عند 5.5 سم للرجال و5.0 سم للنساء." },
      { title: "5 · التشعب الحرقفي", text: "عند الفقرة القطنية الرابعة ينقسم الأبهر إلى شرياني الحوض. سلامة هذا التشعب وأوعية الحوض تحدد ما إذا كانت الدعامة داخل الأوعية (EVAR) ممكنة أم أن الجراحة المفتوحة أنسب." },
      { title: "6 · القولون والغازات", text: "يمرّ القولون أمام الأبهر. الانتفاخ والغازات قد يضغطان على الأنسجة وينقلان النبض إلى جدار البطن، فيشعر الشخص بـ«الخباط» حتى دون وجود تمدد." }
    ],
    sim: {
      bpm: (v) => v + " نبضة/د",
      mmhg: (v) => v + " mmHg",
      stressLow: "منخفض",
      stressMid: "متوسط",
      stressHigh: "مرتفع",
      notes: {
        low: "الإجهاد التقديري على جدار الأبهر منخفض. حافظ على ضغط دم صحي وتابع القطر مع طبيبك.",
        mid: "يزداد الإجهاد على الجدار مع ارتفاع القطر أو ضغط الدم، وتبقى المتابعة الطبية ضرورية.",
        high: "القطر الكبير و/أو ارتفاع ضغط الدم يزيدان الإجهاد على الجدار وخطر المضاعفات. الأولوية: ضبط الضغط والإقلاع عن التدخين."
      }
    }
  };

  function fail(err) {
    card.classList.remove("has3d");
    const art = card.closest ? card.closest(".hero-art") : null;
    const badge = art && art.querySelector(".badge-float");
    const cap = art && art.querySelector("figcaption");
    if (badge) badge.textContent = S.badge;
    if (cap) cap.textContent = S.cap;
    if (window.console && console.warn) console.warn("[3D] fallback:", err);
  }
  function webglOK() {
    try {
      const c = document.createElement("canvas");
      return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl")));
    } catch (e) { return false; }
  }
  if (!window.THREE || !THREE.OrbitControls || !webglOK()) { fail("webgl/three unavailable"); return; }

  const DEFAULT_INFO = S.defaultInfo;

  try { init(); } catch (err) { fail(err); }

  function init() {
    const T = window.THREE;
    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    card.classList.add("has3d");

    /* ------------------------------------------------------------------ */
    /*  المشهد والكاميرا والعارض                                           */
    /* ------------------------------------------------------------------ */
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(34, 1, 0.1, 140);
    const HOME_POS = new T.Vector3(3.6, 1.05, 26.6);
    const HOME_TARGET = new T.Vector3(0, 0.12, 0);
    camera.position.copy(HOME_POS);

    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setClearColor(0x000000, 0);

    const controls = new T.OrbitControls(camera, canvas);
    controls.target.copy(HOME_TARGET);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.rotateSpeed = 0.72;
    controls.zoomSpeed = 0.85;
    controls.minDistance = 2.7;
    controls.maxDistance = 38;
    controls.minPolarAngle = Math.PI * 0.1;
    controls.maxPolarAngle = Math.PI * 0.88;
    controls.autoRotate = !reduceMotion;
    controls.autoRotateSpeed = 0.8;
    controls.update();

    /* ------------------------------------------------------------------ */
    /*  الإضاءة                                                            */
    /* ------------------------------------------------------------------ */
    scene.add(new T.AmbientLight(0xd4efe9, 0.44));
    scene.add(new T.HemisphereLight(0xe6fff9, 0x0a2422, 0.42));

    const key = new T.DirectionalLight(0xfff0dc, 1.02);
    key.position.set(8, 12, 16);
    scene.add(key);

    const fill = new T.DirectionalLight(0x8fe2d4, 0.46);
    fill.position.set(-10, 3, 9);
    scene.add(fill);

    const rim = new T.DirectionalLight(0xa6dcff, 0.52);
    rim.position.set(-2, 8, -12);
    scene.add(rim);

    const redLight = new T.PointLight(0xff7a5e, 0.3, 6.5, 2);
    redLight.position.set(0, 0.42, 0.55);
    scene.add(redLight);

    /* ------------------------------------------------------------------ */
    /*  أدوات بناء الهندسة                                                 */
    /* ------------------------------------------------------------------ */
    const V = (x, y, z) => new T.Vector3(x, y, z);
    const LIN = (hex) => new T.Color(hex).convertSRGBToLinear();
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

    function ramp(u, pts) {
      if (u <= pts[0][0]) return pts[0][1];
      for (let i = 1; i < pts.length; i++) {
        if (u <= pts[i][0]) {
          const t = (u - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]);
          return pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t;
        }
      }
      return pts[pts.length - 1][1];
    }

    // أنبوب بمقاس نصف قطر متغيّر على طول منحنى (يفتح/يغلق حسب الحاجة)
    function tubeGeo(points, radiusFn, tubular, radial, closed) {
      const curve = new T.CatmullRomCurve3(points, !!closed, "catmullrom", 0.5);
      const frames = curve.computeFrenetFrames(tubular, !!closed);
      const cols = radial;
      const count = (tubular + 1) * cols;
      const pos = new Float32Array(count * 3);
      const idx = [];
      let k = 0;
      for (let i = 0; i <= tubular; i++) {
        const u = i / tubular;
        const P = curve.getPointAt(u);
        const N = frames.normals[i], B = frames.binormals[i];
        const r = radiusFn(u);
        for (let j = 0; j < cols; j++) {
          const a = (j / cols) * Math.PI * 2;
          const c = Math.cos(a), s = Math.sin(a);
          pos[k++] = P.x + r * (c * N.x + s * B.x);
          pos[k++] = P.y + r * (c * N.y + s * B.y);
          pos[k++] = P.z + r * (c * N.z + s * B.z);
        }
      }
      for (let i = 0; i < tubular; i++) {
        for (let j = 0; j < cols; j++) {
          const j2 = (j + 1) % cols;
          const a = i * cols + j, b = a + cols;
          // اتجاه مضلعات خارجي (نحو خارج الأنبوب)
          idx.push(a, a - j + j2, b, b, a - j + j2, b - j + j2);
        }
      }
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.BufferAttribute(pos, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    }

    // جسم مُدار (Loft) من مقاطع أفقية بيضاوية فائقة مع تنعيم كاتمول-روم
    function sampleKey(keys, field, y) {
      let i = 0;
      while (i < keys.length - 2 && y > keys[i + 1].y) i++;
      const k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(keys.length - 1, i + 2)];
      const t = clamp((y - k1.y) / (k2.y - k1.y), 0, 1);
      const p0 = k0[field], p1 = k1[field], p2 = k2[field], p3 = k3[field];
      const t2 = t * t, t3 = t2 * t;
      return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
    }
    function loftGeo(keys, rings, radial) {
      const y0 = keys[0].y, y1 = keys[keys.length - 1].y;
      const cols = radial;
      const count = (rings + 1) * cols;
      const pos = new Float32Array(count * 3);
      const idx = [];
      let k = 0;
      for (let i = 0; i <= rings; i++) {
        const y = y0 + (y1 - y0) * (i / rings);
        const rx = Math.max(0.04, sampleKey(keys, "rx", y));
        const rzF = Math.max(0.04, sampleKey(keys, "rzF", y));
        const rzB = Math.max(0.04, sampleKey(keys, "rzB", y));
        const cz = sampleKey(keys, "cz", y);
        const n = clamp(sampleKey(keys, "n", y), 1.7, 3.2);
        const e = 2 / n;
        for (let j = 0; j < cols; j++) {
          const a = (j / cols) * Math.PI * 2;
          const c = Math.cos(a), s = Math.sin(a);
          const sx = (c >= 0 ? 1 : -1) * Math.pow(Math.abs(c), e);
          const sz = (s >= 0 ? 1 : -1) * Math.pow(Math.abs(s), e);
          pos[k++] = rx * sx;
          pos[k++] = y;
          pos[k++] = cz + (s >= 0 ? rzF : rzB) * sz;
        }
      }
      for (let i = 0; i < rings; i++) {
        for (let j = 0; j < cols; j++) {
          const j2 = (j + 1) % cols;
          const a = i * cols + j, b = a + cols;
          idx.push(a, b, a - j + j2, b, b - j + j2, a - j + j2);
        }
      }
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.BufferAttribute(pos, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    }

    // إضافة كرة/شبه كرة بمقاسات وموضع
    function addEllipsoid(parent, mat, rx, ry, rz, x, y, z, seg) {
      const m = new T.Mesh(new T.SphereGeometry(1, seg || 24, Math.max(12, Math.round((seg || 24) * 0.7))), mat);
      m.scale.set(rx, ry, rz);
      m.position.set(x, y, z);
      parent.add(m);
      return m;
    }

    // مجموعة محورية لتمكين التمدد/التقلص حول نقطة ثابتة
    function makePivot(parent, px, py, pz) {
      const g = new T.Group();
      g.position.set(px, py, pz);
      const inner = new T.Group();
      inner.position.set(-px, -py, -pz);
      g.add(inner);
      parent.add(g);
      return { g, inner };
    }

    // نسيج شعاعي مُولَّد محلياً (نقاط التدفق، الهالة، الظل الأرضي)
    function radialTexture(stops, size) {
      const c = document.createElement("canvas");
      c.width = c.height = size || 64;
      const x = c.getContext("2d");
      const h = c.width / 2;
      const gr = x.createRadialGradient(h, h, 0, h, h, h);
      stops.forEach(s => gr.addColorStop(s[0], s[1]));
      x.fillStyle = gr;
      x.fillRect(0, 0, c.width, c.height);
      const tex = new T.CanvasTexture(c);
      return tex;
    }

    /* ------------------------------------------------------------------ */
    /*  الخامات                                                            */
    /* ------------------------------------------------------------------ */
    // بشرة شفافة واقعية مع حافة ضوئية (Fresnel) تُبرز silhouette الجسم
    function makeSkinMat(opacity, rimStrength) {
      const m = new T.MeshPhysicalMaterial({
        color: LIN("#e3ab8c"),
        roughness: 0.52,
        metalness: 0.0,
        clearcoat: 0.35,
        clearcoatRoughness: 0.55,
        transparent: true,
        opacity: opacity,
        depthWrite: false,
        side: T.FrontSide,
        emissive: LIN("#3b1d15"),
        emissiveIntensity: 0.22
      });
      m.onBeforeCompile = function (shader) {
        shader.uniforms.uRim = { value: new T.Color("#86e8db") };
        shader.fragmentShader = shader.fragmentShader
          .replace("#include <common>", "#include <common>\nuniform vec3 uRim;")
          .replace("#include <dithering_fragment>",
            "float khRim = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 2.4);\n" +
            "gl_FragColor.rgb += uRim * khRim * " + rimStrength.toFixed(2) + ";\n" +
            "gl_FragColor.a = min(1.0, gl_FragColor.a + khRim * 0.5);\n" +
            "#include <dithering_fragment>");
      };
      m.customProgramCacheKey = function () { return "kh-skin-" + opacity; };
      return m;
    }
    const skinMat = makeSkinMat(0.3, 1.05);
    const hairMat = new T.MeshStandardMaterial({ color: LIN("#3a281e"), roughness: 0.86, metalness: 0.0 });
    const headMat = new T.MeshStandardMaterial({ color: LIN("#dba283"), roughness: 0.62, metalness: 0.0, emissive: LIN("#3a180e"), emissiveIntensity: 0.14 });
    const browMat = new T.MeshStandardMaterial({ color: LIN("#3a261c"), roughness: 0.85, metalness: 0.0 });
    const eyeMat = new T.MeshStandardMaterial({ color: LIN("#2a1a13"), roughness: 0.5, metalness: 0.0 });
    const scleraMat = new T.MeshStandardMaterial({ color: LIN("#f1e9df"), roughness: 0.55, metalness: 0.0, emissive: LIN("#2b2620"), emissiveIntensity: 0.12 });
    const lipMat = new T.MeshStandardMaterial({ color: LIN("#b0685c"), roughness: 0.62, metalness: 0.0 });

    const boneMat = new T.MeshStandardMaterial({ color: LIN("#d6c8ad"), roughness: 0.84, metalness: 0.0, emissive: LIN("#241c10"), emissiveIntensity: 0.07 });
    const discMat = new T.MeshStandardMaterial({ color: LIN("#b9c9c3"), roughness: 0.7, metalness: 0.0 });

    const heartMat = new T.MeshStandardMaterial({ color: LIN("#b52a2c"), roughness: 0.42, metalness: 0.02, emissive: LIN("#3d0909"), emissiveIntensity: 0.32 });
    const lungMat = new T.MeshStandardMaterial({ color: LIN("#e58f95"), roughness: 0.62, metalness: 0.0, transparent: true, opacity: 0.4, depthWrite: false, side: T.DoubleSide, emissive: LIN("#4a151b"), emissiveIntensity: 0.2 });
    const diaphragmMat = new T.MeshStandardMaterial({ color: LIN("#d08b7d"), roughness: 0.72, metalness: 0.0, transparent: true, opacity: 0.62, depthWrite: false, side: T.DoubleSide });
    const liverMat = new T.MeshStandardMaterial({ color: LIN("#8f4436"), roughness: 0.44, metalness: 0.02, emissive: LIN("#2a0d0a"), emissiveIntensity: 0.16 });
    const stomachMat = new T.MeshStandardMaterial({ color: LIN("#d49480"), roughness: 0.52, metalness: 0.0 });
    const gutMat = new T.MeshStandardMaterial({ color: LIN("#cf9377"), roughness: 0.66, metalness: 0.0, transparent: true, opacity: 0.86, depthWrite: false });
    const gutDeepMat = new T.MeshStandardMaterial({ color: LIN("#d6a18b"), roughness: 0.68, metalness: 0.0, transparent: true, opacity: 0.78, depthWrite: false });
    const kidneyMat = new T.MeshStandardMaterial({ color: LIN("#a64a44"), roughness: 0.42, metalness: 0.02, emissive: LIN("#2c0b0a"), emissiveIntensity: 0.14 });
    const adrenalMat = new T.MeshStandardMaterial({ color: LIN("#d9b25e"), roughness: 0.6, metalness: 0.0 });
    const spleenMat = new T.MeshStandardMaterial({ color: LIN("#7c3f56"), roughness: 0.55, metalness: 0.0 });
    const pancreasMat = new T.MeshStandardMaterial({ color: LIN("#e0b878"), roughness: 0.62, metalness: 0.0 });
    const cavaMat = new T.MeshStandardMaterial({ color: LIN("#4c6ea8"), roughness: 0.45, metalness: 0.02, transparent: true, opacity: 0.85, emissive: LIN("#0a1630"), emissiveIntensity: 0.2 });

    /* ------------------------------------------------------------------ */
    /*  1) الجسم البشري (البشرة)                                           */
    /* ------------------------------------------------------------------ */
    const skinGroup = new T.Group();
    scene.add(skinGroup);

    const TORSO_KEYS = [
      { y: -1.92, rx: 0.50, rzF: 0.42, rzB: 0.46, cz: 0.02, n: 2.0 },
      { y: -1.62, rx: 1.05, rzF: 0.62, rzB: 0.74, cz: 0.02, n: 2.1 },
      { y: -1.15, rx: 1.44, rzF: 0.82, rzB: 0.94, cz: 0.04, n: 2.2 },
      { y: -0.50, rx: 1.40, rzF: 0.84, rzB: 0.88, cz: 0.05, n: 2.3 },
      { y: 0.25, rx: 1.25, rzF: 0.82, rzB: 0.82, cz: 0.06, n: 2.3 },
      { y: 1.00, rx: 1.20, rzF: 0.78, rzB: 0.80, cz: 0.05, n: 2.4 },
      { y: 1.70, rx: 1.28, rzF: 0.82, rzB: 0.84, cz: 0.03, n: 2.5 },
      { y: 2.50, rx: 1.44, rzF: 0.92, rzB: 0.88, cz: 0.00, n: 2.6 },
      { y: 3.30, rx: 1.58, rzF: 0.97, rzB: 0.90, cz: -0.01, n: 2.6 },
      { y: 3.95, rx: 1.64, rzF: 0.90, rzB: 0.88, cz: -0.02, n: 2.5 },
      { y: 4.32, rx: 1.58, rzF: 0.72, rzB: 0.76, cz: -0.03, n: 2.3 },
      { y: 4.62, rx: 1.25, rzF: 0.56, rzB: 0.62, cz: -0.03, n: 2.1 },
      { y: 4.88, rx: 0.72, rzF: 0.46, rzB: 0.50, cz: -0.02, n: 2.0 },
      { y: 5.06, rx: 0.46, rzF: 0.40, rzB: 0.42, cz: -0.02, n: 2.0 }
    ];
    const torsoMesh = new T.Mesh(loftGeo(TORSO_KEYS, 72, 44), skinMat);
    torsoMesh.renderOrder = 20;
    skinGroup.add(torsoMesh);

    // الرقبة
    {
      const g = tubeGeo([V(0, 4.62, -0.03), V(0, 4.95, -0.02), V(0, 5.32, 0.0)], u => 0.47 - 0.06 * u, 10, 20);
      const neck = new T.Mesh(g, skinMat);
      neck.renderOrder = 20;
      skinGroup.add(neck);
    }

    // الرأس (مع تشكيل الفك والذقن)
    function makeHeadGeo() {
      const g = new T.SphereGeometry(1, 40, 30);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const nx = p.getX(i), ny = p.getY(i), nz = p.getZ(i);
        const jaw = smooth((0.15 - ny) / 1.0);
        let x = nx * (1 - 0.30 * jaw);
        let z = nz * (1 - 0.14 * jaw);
        if (nz < 0) z *= 0.95;
        z += 0.06 * jaw * (nz > 0 ? 1 : 0);
        p.setXYZ(i, x * 0.74, ny * 0.92, z * 0.86);
      }
      g.computeVertexNormals();
      return g;
    }
    const headGeo = makeHeadGeo();
    const headMesh = new T.Mesh(headGeo, headMat);
    headMesh.position.set(0, 5.97, 0.02);
    headMesh.renderOrder = 21;
    skinGroup.add(headMesh);

    // الشعر: غطاء علوي/خلفي مع خط شعر طبيعي مرتفع على الجبهة وصدغين
    {
      const hg = new T.SphereGeometry(1, 44, 26, 0, Math.PI * 2, 0, Math.PI * 0.66);
      const hp = hg.attributes.position;
      for (let i = 0; i < hp.count; i++) {
        const nx = hp.getX(i), nz = hp.getZ(i);
        let ny = hp.getY(i);
        const k = smooth((nz + 0.3) / 0.8);
        if (k > 0) {
          // خط الشعر: مرتفع في الجبهة، ينحدر عند الصدغين، ثم يلتف خلف الأذنين
          const q = smooth((nz + 0.25) / 1.1);
          const line = -0.14 + 0.55 * q - 0.13 * Math.abs(nx) * q + 0.025 * Math.exp(-Math.pow(nx / 0.22, 2)) * q;
          if (ny < line) ny = ny + (line - ny) * k;
        }
        hp.setY(i, ny);
      }
      hg.computeVertexNormals();
      const hair = new T.Mesh(hg, hairMat);
      hair.scale.set(0.765, 0.945, 0.885);
      hair.position.set(0, 5.972, 0.008);
      skinGroup.add(hair);
    }
    // الأنف والأذنان والعينان والحاجبان والفم
    {
      const nose = addEllipsoid(skinGroup, headMat, 0.075, 0.16, 0.1, 0, 5.87, 0.85, 16);
      nose.renderOrder = 22;
      for (let s = -1; s <= 1; s += 2) {
        const ear = addEllipsoid(skinGroup, headMat, 0.055, 0.185, 0.115, s * 0.735, 5.96, 0.0, 14);
        ear.renderOrder = 21;
        const white = addEllipsoid(skinGroup, scleraMat, 0.123, 0.054, 0.036, s * 0.245, 6.03, 0.805, 16);
        white.renderOrder = 23;
        const iris = addEllipsoid(skinGroup, eyeMat, 0.05, 0.05, 0.03, s * 0.245, 6.03, 0.83, 12);
        iris.renderOrder = 24;
        const brow = addEllipsoid(skinGroup, browMat, 0.14, 0.028, 0.032, s * 0.25, 6.155, 0.805, 12);
        brow.rotation.z = s * -0.1;
        brow.renderOrder = 23;
      }
      const mouth = addEllipsoid(skinGroup, lipMat, 0.15, 0.027, 0.03, 0, 5.63, 0.792, 16);
      mouth.renderOrder = 23;
    }

    // الأذرع والأيدي
    const ARM_PTS = [
      [V(1.46, 4.08, -0.02), V(1.72, 3.2, -0.04), V(1.90, 1.62, -0.12), V(1.96, 0.25, 0.0), V(1.96, -1.08, 0.18)],
      [V(-1.46, 4.08, -0.02), V(-1.72, 3.2, -0.04), V(-1.90, 1.62, -0.12), V(-1.96, 0.25, 0.0), V(-1.96, -1.08, 0.18)]
    ];
    const armRadius = [[0, 0.44], [0.12, 0.42], [0.3, 0.37], [0.48, 0.31], [0.62, 0.34], [0.84, 0.27], [1, 0.22]];
    for (let side = 0; side < 2; side++) {
      const s = side === 0 ? 1 : -1;
      const arm = new T.Mesh(tubeGeo(ARM_PTS[side], u => ramp(u, armRadius), 30, 14), skinMat);
      arm.renderOrder = 20;
      skinGroup.add(arm);
      const deltoid = addEllipsoid(skinGroup, skinMat, 0.42, 0.48, 0.44, s * 1.56, 4.08, -0.02, 20);
      deltoid.renderOrder = 20;
      // الكف
      const palm = addEllipsoid(skinGroup, skinMat, 0.085, 0.29, 0.19, s * 1.96, -1.37, 0.2, 16);
      palm.rotation.x = -0.06;
      palm.renderOrder = 20;
      // الأصابع
      const fz = [0.045, 0.125, 0.205, 0.285];
      const fl = [0.38, 0.44, 0.42, 0.35];
      for (let f = 0; f < 4; f++) {
        const zz = 0.2 + (fz[f] - 0.165);
        const fg = tubeGeo([V(s * 1.95, -1.6, zz), V(s * 1.94, -1.72 - fl[f] * 0.45, zz + 0.01), V(s * 1.91, -1.66 - fl[f], zz + 0.03)], u => 0.052 - 0.016 * u, 6, 7);
        const fm = new T.Mesh(fg, skinMat);
        fm.renderOrder = 20;
        skinGroup.add(fm);
      }
      // الإبهام
      const tg = tubeGeo([V(s * 1.88, -1.23, 0.32), V(s * 1.82, -1.38, 0.37), V(s * 1.8, -1.55, 0.39)], u => 0.062 - 0.018 * u, 6, 7);
      const tm = new T.Mesh(tg, skinMat);
      tm.renderOrder = 20;
      skinGroup.add(tm);
    }

    // الساقان والقدمان والأرداف
    const LEG_PTS = [
      [V(0.66, -1.12, 0.0), V(0.62, -2.5, 0.08), V(0.58, -4.12, 0.1), V(0.57, -5.05, -0.02), V(0.56, -6.2, -0.06)],
      [V(-0.66, -1.12, 0.0), V(-0.62, -2.5, 0.08), V(-0.58, -4.12, 0.1), V(-0.57, -5.05, -0.02), V(-0.56, -6.2, -0.06)]
    ];
    const legRadius = [[0, 0.64], [0.15, 0.64], [0.42, 0.53], [0.56, 0.4], [0.7, 0.445], [0.86, 0.32], [1, 0.235]];
    // قدم بأسفل مسطّح
    function makeFootGeo() {
      const g = new T.SphereGeometry(1, 24, 16);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        if (y < -0.58) y = -0.58 - (y + 0.58) * 0.12;
        if (z > 0.2) x *= 1 - 0.18 * (z - 0.2);
        p.setXYZ(i, x * 0.26, y * 0.24, z * 0.58);
      }
      g.computeVertexNormals();
      return g;
    }
    const footGeo = makeFootGeo();
    for (let side = 0; side < 2; side++) {
      const s = side === 0 ? 1 : -1;
      const leg = new T.Mesh(tubeGeo(LEG_PTS[side], u => ramp(u, legRadius), 34, 16), skinMat);
      leg.renderOrder = 20;
      skinGroup.add(leg);
      const foot = new T.Mesh(footGeo, skinMat);
      foot.position.set(s * 0.57, -6.55, 0.2);
      foot.rotation.y = s * -0.08;
      foot.renderOrder = 20;
      skinGroup.add(foot);
      const glute = addEllipsoid(skinGroup, skinMat, 0.72, 0.68, 0.48, s * 0.6, -1.02, -0.52, 20);
      glute.renderOrder = 20;
    }

    // ظل أرضي خفيف
    {
      const shadowTex = radialTexture([[0, "rgba(3,16,15,.62)"], [0.55, "rgba(3,16,15,.28)"], [1, "rgba(3,16,15,0)"]], 128);
      const shadow = new T.Mesh(
        new T.CircleGeometry(2.6, 40),
        new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
      );
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.set(0, -6.82, 0.05);
      scene.add(shadow);
    }

    /* ------------------------------------------------------------------ */
    /*  2) الهيكل العظمي (العمود الفقري، القفص الصدري، الحوض، العظام)      */
    /* ------------------------------------------------------------------ */
    const boneGroup = new T.Group();
    scene.add(boneGroup);

    // 2-أ) العمود الفقري (InstancedMesh للفقرات والأقراص والنواتئ)
    {
      const list = [];
      for (let i = 0; i < 7; i++) list.push({ y: 5.12 - i * 0.135, z: -0.17 - i * 0.03, r: 0.1 + i * 0.006, h: 0.082, proc: 0.16 + i * 0.012 });
      for (let i = 0; i < 12; i++) {
        const t = i / 11;
        list.push({ y: 4.05 - i * 0.185, z: -0.34 - 0.22 * Math.sin(Math.PI * (0.06 + 0.86 * t)), r: 0.132 + t * 0.04, h: 0.108, proc: 0.3 + 0.12 * Math.sin(Math.PI * t) });
      }
      for (let i = 0; i < 5; i++) {
        const t = i / 4;
        list.push({ y: 1.72 - i * 0.46, z: -0.46 + 0.13 * Math.sin(Math.PI * t), r: 0.17 + t * 0.05, h: 0.15, proc: 0.3 + 0.06 * t });
      }
      const n = list.length;
      const bodyInst = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 16), boneMat, n);
      const spinInst = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), boneMat, n);
      const transInst = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), boneMat, n * 2);
      const discs = [];
      const mat4 = new T.Matrix4(), pos = new T.Vector3(), quat = new T.Quaternion(), scl = new T.Vector3(), eul = new T.Euler();
      list.forEach((v, i) => {
        pos.set(0, v.y, v.z); scl.set(v.r, v.h, v.r * 0.92);
        mat4.compose(pos, quat.identity(), scl); bodyInst.setMatrixAt(i, mat4);
        // ناتئ شوكي مائل للخلف والأسفل
        eul.set(-0.22, 0, 0); quat.setFromEuler(eul);
        pos.set(0, v.y - 0.02, v.z - v.r * 0.86 - v.proc / 2);
        scl.set(0.075, 0.085, v.proc + 0.14);
        mat4.compose(pos, quat, scl); spinInst.setMatrixAt(i, mat4);
        // نواتئ مستعرضة
        for (let k = 0; k < 2; k++) {
          const sd = k === 0 ? 1 : -1;
          quat.identity();
          pos.set(sd * (v.r * 0.95 + 0.04), v.y, v.z - 0.02);
          scl.set(v.r * 1.75 + 0.12, 0.05, 0.085);
          mat4.compose(pos, quat, scl); transInst.setMatrixAt(i * 2 + k, mat4);
        }
        if (i < n - 1) {
          const nx = list[i + 1];
          const gap = v.y - nx.y;
          if (gap > 0 && gap < 0.52) discs.push({ y: (v.y + nx.y) / 2, z: (v.z + nx.z) / 2, r: Math.min(v.r, nx.r) * 0.9, h: gap * 0.26 });
        }
      });
      [bodyInst, spinInst, transInst].forEach(m => { m.frustumCulled = false; m.instanceMatrix.needsUpdate = true; boneGroup.add(m); });
      const discInst = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 14), discMat, discs.length);
      discs.forEach((d, i) => {
        pos.set(0, d.y, d.z); scl.set(d.r, d.h, d.r * 0.9);
        mat4.compose(pos, quat.identity(), scl); discInst.setMatrixAt(i, mat4);
      });
      discInst.frustumCulled = false;
      boneGroup.add(discInst);
      // العجز والعصعص
      const sacrum = new T.Mesh(tubeGeo([V(0, -0.34, 0), V(0, -0.75, 0.01), V(0, -1.15, 0), V(0, -1.52, -0.02)], u => 0.25 - 0.185 * u, 22, 12), boneMat);
      sacrum.position.set(0, 0, -0.47);
      sacrum.scale.set(1, 1, 0.55);
      boneGroup.add(sacrum);
    }

    // 2-ب) القفص الصدري والقص والترقوتان (داخل مجموعة محورية للتنفس)
    const ribsPivot = makePivot(boneGroup, 0, 2.0, 0);
    {
      const ribInner = ribsPivot.inner;
      for (let s = -1; s <= 1; s += 2) {
        for (let i = 0; i < 12; i++) {
          const t = i / 11;
          const yb = 4.02 - i * 0.172;
          const width = i < 2 ? 0.72 + i * 0.12 : (i < 7 ? 0.94 + (i - 2) * 0.012 : 1.0 - (i - 7) * 0.035);
          const drop = 0.16 + 0.08 * t;
          const zBack = -0.5 - 0.08 * Math.sin(Math.PI * t);
          const pts = [];
          if (i <= 6) {
            pts.push(V(s * 0.24, yb + 0.05, zBack));
            pts.push(V(s * 0.82 * width, yb + 0.02, zBack + 0.22));
            pts.push(V(s * 1.22 * width, yb - 0.05, -0.1));
            pts.push(V(s * 1.06 * width, yb - 0.12, 0.36));
            pts.push(V(s * 0.42, yb - drop * 0.7, 0.68));
            pts.push(V(s * 0.14, yb - drop, 0.73));
          } else if (i <= 9) {
            const k = (i - 7) / 3;
            pts.push(V(s * 0.24, yb + 0.05, zBack));
            pts.push(V(s * 0.82 * width, yb + 0.02, zBack + 0.22));
            pts.push(V(s * 1.14 * width, yb - 0.05, -0.08));
            pts.push(V(s * 0.98 * width, yb - 0.12, 0.34));
            pts.push(V(s * (0.5 - 0.08 * k), yb - 0.2 - 0.14 * k, 0.62));
            pts.push(V(s * (0.2 - 0.05 * k), yb - 0.32 - 0.22 * k, 0.7));
          } else {
            const k = i - 10;
            pts.push(V(s * 0.24, yb + 0.04, zBack));
            pts.push(V(s * 0.7, yb, zBack + 0.25));
            pts.push(V(s * (0.95 - 0.05 * k), yb - 0.04, -0.05));
            pts.push(V(s * (0.82 - 0.05 * k), yb - 0.1, 0.3));
          }
          const rib = new T.Mesh(tubeGeo(pts, u => 0.07 - 0.02 * u, 24, 7), boneMat);
          ribInner.add(rib);
        }
        // الترقوة
        ribInner.add(new T.Mesh(tubeGeo([
          V(s * 0.08, 4.45, 0.6), V(s * 0.5, 4.5, 0.64), V(s * 1.1, 4.44, 0.4), V(s * 1.48, 4.28, 0.08)
        ], u => 0.066 - 0.02 * u, 18, 7), boneMat));
      }
      // القص
      const sternumParts = [
        [0.34, 0.42, 0.1, 0, 4.28, 0.72, -0.14],
        [0.3, 0.85, 0.09, 0, 3.68, 0.8, 0.05],
        [0.14, 0.26, 0.07, 0, 3.05, 0.75, 0.1]
      ];
      sternumParts.forEach(p => {
        const m = new T.Mesh(new T.BoxGeometry(p[0], p[1], p[2]), boneMat);
        m.position.set(p[3], p[4], p[5]);
        m.rotation.x = p[6];
        ribInner.add(m);
      });
    }

    // 2-ج) عظام الحوض والأطراف والجمجمة
    {
      const iliumGeo = new T.SphereGeometry(1, 22, 16);
      for (let s = -1; s <= 1; s += 2) {
        const wing = new T.Mesh(iliumGeo, boneMat);
        wing.scale.set(0.24, 0.56, 0.5);
        wing.position.set(s * 0.82, -0.88, -0.08);
        wing.rotation.z = -s * 0.42;
        wing.rotation.y = -s * 0.35;
        boneGroup.add(wing);
        addEllipsoid(boneGroup, boneMat, 0.2, 0.2, 0.2, s * 0.64, -1.2, 0.0, 16);
        boneGroup.add(new T.Mesh(tubeGeo([
          V(s * 0.6, -1.25, 0.1), V(s * 0.45, -1.46, 0.3), V(s * 0.04, -1.5, 0.4)
        ], u => 0.085 - 0.02 * u, 12, 8), boneMat));

        // عظام الذراع (العضد، الكعبرة والزند)
        const hum = new T.Mesh(tubeGeo([
          V(s * 1.5, 3.95, -0.02), V(s * 1.7, 3.0, -0.04), V(s * 1.86, 1.72, -0.1)
        ], u => 0.105 - 0.03 * u, 16, 10), boneMat);
        boneGroup.add(hum);
        addEllipsoid(boneGroup, boneMat, 0.13, 0.13, 0.13, s * 1.5, 3.93, -0.02, 12);
        addEllipsoid(boneGroup, boneMat, 0.11, 0.11, 0.11, s * 1.85, 1.76, -0.1, 12);
        boneGroup.add(new T.Mesh(tubeGeo([
          V(s * 1.88, 1.58, -0.09), V(s * 1.93, 0.42, 0.01), V(s * 1.94, -0.86, 0.15)
        ], u => 0.05 - 0.016 * u, 14, 8), boneMat));
        boneGroup.add(new T.Mesh(tubeGeo([
          V(s * 1.82, 1.56, -0.14), V(s * 1.87, 0.42, -0.04), V(s * 1.88, -0.86, 0.1)
        ], u => 0.042 - 0.012 * u, 14, 8), boneMat));

        // عظام الساق (الفخذ، الظنبوب والشظية)
        boneGroup.add(new T.Mesh(tubeGeo([
          V(s * 0.65, -1.28, 0.0), V(s * 0.62, -2.5, 0.06), V(s * 0.58, -4.02, 0.08)
        ], u => 0.145 - 0.045 * u, 18, 10), boneMat));
        addEllipsoid(boneGroup, boneMat, 0.17, 0.17, 0.17, s * 0.65, -1.24, 0.0, 14);
        addEllipsoid(boneGroup, boneMat, 0.16, 0.15, 0.16, s * 0.58, -4.1, 0.09, 14);
        boneGroup.add(new T.Mesh(tubeGeo([
          V(s * 0.58, -4.22, 0.08), V(s * 0.57, -5.2, -0.02), V(s * 0.56, -6.18, -0.04)
        ], u => 0.115 - 0.04 * u, 18, 10), boneMat));
        boneGroup.add(new T.Mesh(tubeGeo([
          V(s * 0.67, -4.3, 0.04), V(s * 0.66, -5.2, -0.06), V(s * 0.65, -6.12, -0.06)
        ], u => 0.04 - 0.012 * u, 14, 7), boneMat));
      }
      // الجمجمة
      const skull = new T.Mesh(headGeo, boneMat);
      skull.scale.set(0.84, 0.84, 0.84);
      skull.position.set(0, 5.97, 0.02);
      boneGroup.add(skull);
    }

    /* ------------------------------------------------------------------ */
    /*  3) القلب والرئتان والحجاب الحاجز والوريد الأجوف                     */
    /* ------------------------------------------------------------------ */
    const thoraxGroup = new T.Group();
    scene.add(thoraxGroup);

    const lungsPivot = makePivot(thoraxGroup, 0, 2.18, 0);
    {
      // رئة بشكل إسفنجي مائل
      function makeLungGeo(side) {
        const g = new T.SphereGeometry(1, 28, 20);
        const p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const nx = p.getX(i), ny = p.getY(i), nz = p.getZ(i);
          const apex = smooth((ny - 0.1) / 0.9);
          const sx = 1 - 0.3 * apex;
          const sz = 1 - 0.24 * apex;
          const med = (nx * side < 0) ? 1 - 0.26 * Math.abs(nx) : 1;
          const base = ny < -0.35 ? 1 - 0.1 * smooth((-ny - 0.35) / 0.65) : 1;
          p.setXYZ(i, nx * 0.54 * sx * med, ny * 1.02 * base, nz * 0.5 * sz * med);
        }
        g.computeVertexNormals();
        return g;
      }
      const lungL = new T.Mesh(makeLungGeo(1), lungMat);
      lungL.position.set(0.8, 3.22, -0.02);
      lungL.rotation.z = -0.05;
      lungsPivot.inner.add(lungL);
      const lungR = new T.Mesh(makeLungGeo(-1), lungMat);
      lungR.position.set(-0.8, 3.22, -0.02);
      lungR.rotation.z = 0.05;
      lungsPivot.inner.add(lungR);
      // قصبات هوائية رئيسية
      for (let s = -1; s <= 1; s += 2) {
        const br = new T.Mesh(tubeGeo([
          V(0, 4.05, 0.02), V(s * 0.28, 3.85, 0.0), V(s * 0.58, 3.55, -0.02), V(s * 0.8, 3.2, -0.02)
        ], u => 0.075 - 0.035 * u, 14, 8), new T.MeshStandardMaterial({ color: LIN("#e3c7bf"), roughness: 0.7 }));
        lungsPivot.inner.add(br);
      }
    }

    const heartGroup = new T.Group();
    heartGroup.position.set(0.25, 3.32, 0.2);
    thoraxGroup.add(heartGroup);
    {
      const ventricle = addEllipsoid(heartGroup, heartMat, 0.56, 0.76, 0.5, 0.02, -0.02, 0.02, 28);
      ventricle.rotation.z = 0.36;
      addEllipsoid(heartGroup, heartMat, 0.36, 0.34, 0.34, -0.36, 0.22, -0.04, 20);
      addEllipsoid(heartGroup, heartMat, 0.32, 0.28, 0.3, 0.14, 0.42, -0.2, 20);
      // الشريان الرئوي
      heartGroup.add(new T.Mesh(tubeGeo([
        V(0.08, 0.42, 0.16), V(0.0, 0.62, 0.06), V(-0.1, 0.58, -0.12)
      ], u => 0.115 - 0.045 * u, 12, 9), new T.MeshStandardMaterial({ color: LIN("#8e4b58"), roughness: 0.5 })));
    }

    // الحجاب الحاجز (قبة)
    const diaphragm = new T.Mesh(new T.SphereGeometry(1, 36, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), diaphragmMat);
    const DIA_BASE_Y = 1.8;
    diaphragm.position.set(0, DIA_BASE_Y, -0.03);
    diaphragm.scale.set(1.22, 0.36, 0.76);
    thoraxGroup.add(diaphragm);

    // الوريد الأجوف السفلي (أزرق) بجانب الأبهر
    {
      const cava = new T.Mesh(tubeGeo([
        V(-0.2, 0.1, -0.2), V(-0.2, 0.8, -0.24), V(-0.22, 1.6, -0.27), V(-0.25, 2.55, -0.22), V(-0.32, 3.4, -0.08)
      ], u => 0.075 + 0.02 * Math.sin(u * Math.PI), 24, 10), cavaMat);
      cava.frustumCulled = false;
      scene.add(cava);
    }

    /* ------------------------------------------------------------------ */
    /*  4) الكلى والغدد الكظرية                                            */
    /* ------------------------------------------------------------------ */
    const kidneyGroup = new T.Group();
    scene.add(kidneyGroup);
    {
      // شكل الكلية على شكل حبة فاصولياء (انخفاض في الجهة الإنسية)
      function makeKidneyGeo() {
        const g = new T.SphereGeometry(1, 26, 20);
        const p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const nx = p.getX(i), ny = p.getY(i), nz = p.getZ(i);
          let x = nx;
          if (nx < 0) {
            const dent = Math.exp(-Math.pow(ny / 0.42, 2));
            x = nx * (1 - 0.42 * dent);
          }
          p.setXYZ(i, x, ny * (1 - 0.12 * Math.abs(nx)), nz);
        }
        g.computeVertexNormals();
        return g;
      }
      const kGeo = makeKidneyGeo();
      const kL = new T.Mesh(kGeo, kidneyMat);
      kL.scale.set(0.27, 0.44, 0.25);
      kL.position.set(0.86, 1.1, -0.38);
      kL.rotation.z = -0.14;
      kL.rotation.y = 0.25;
      kidneyGroup.add(kL);
      const kR = new T.Mesh(kGeo, kidneyMat);
      kR.scale.set(-0.27, 0.44, 0.25);
      kR.position.set(-0.86, 0.98, -0.38);
      kR.rotation.z = 0.14;
      kR.rotation.y = -0.25;
      kidneyGroup.add(kR);
      // الغدد الكظرية
      addEllipsoid(kidneyGroup, adrenalMat, 0.13, 0.085, 0.11, 0.82, 1.56, -0.36, 12);
      addEllipsoid(kidneyGroup, adrenalMat, 0.13, 0.085, 0.11, -0.82, 1.44, -0.36, 12);
    }

    /* ------------------------------------------------------------------ */
    /*  5) الجهاز الهضمي (الكبد، المعدة، الطحال، البنكرياس، الأمعاء)       */
    /* ------------------------------------------------------------------ */
    const gutGroup = new T.Group();
    scene.add(gutGroup);
    {
      // الكبد (فص أيمن كبير + فص أيسر أصغر)
      function makeLiverGeo() {
        const g = new T.SphereGeometry(1, 30, 22);
        const p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const nx = p.getX(i), ny = p.getY(i), nz = p.getZ(i);
          const leftSide = smooth((nx - 0.05) / 0.95);
          const x = nx * 0.82;
          const y = ny * (1 - 0.45 * leftSide) * 0.62;
          const z = nz * (1 - 0.3 * leftSide) * 0.58;
          p.setXYZ(i, x, y, z);
        }
        g.computeVertexNormals();
        return g;
      }
      const liver = new T.Mesh(makeLiverGeo(), liverMat);
      liver.position.set(-0.52, 1.72, 0.17);
      liver.rotation.z = -0.1;
      gutGroup.add(liver);

      // المعدة
      const stomach = addEllipsoid(gutGroup, stomachMat, 0.4, 0.44, 0.32, 0.64, 1.68, 0.2, 24);
      stomach.rotation.z = -0.48;
      gutGroup.add(new T.Mesh(tubeGeo([
        V(0.68, 1.36, 0.2), V(0.44, 1.3, 0.22), V(0.18, 1.38, 0.18)
      ], u => 0.115 - 0.03 * u, 12, 10), stomachMat));

      // الطحال
      const spleen = addEllipsoid(gutGroup, spleenMat, 0.19, 0.3, 0.18, 1.0, 1.92, -0.2, 18);
      spleen.rotation.z = -0.3;

      // البنكرياس
      gutGroup.add(new T.Mesh(tubeGeo([
        V(-0.3, 1.44, -0.04), V(0.1, 1.38, -0.02), V(0.5, 1.48, -0.1), V(0.82, 1.66, -0.18)
      ], u => 0.085 - 0.025 * u, 18, 9), pancreasMat));

      // القولون (إطار حول البطن مع تموّجات هاوسْترا)
      const colonPts = [
        V(-0.96, 0.24, 0.12), V(-1.03, 0.62, 0.2), V(-1.03, 1.08, 0.22), V(-0.93, 1.46, 0.22),
        V(-0.55, 1.33, 0.37), V(0.0, 1.25, 0.43), V(0.55, 1.31, 0.37), V(0.92, 1.54, 0.18),
        V(0.99, 1.24, 0.18), V(0.99, 0.8, 0.16), V(0.95, 0.4, 0.12),
        V(0.74, 0.08, 0.14), V(0.38, -0.12, 0.1), V(0.06, -0.34, -0.04),
        V(0.0, -0.78, -0.18), V(0.0, -1.22, -0.22)
      ];
      const colon = new T.Mesh(
        tubeGeo(colonPts, u => {
          const base = ramp(u, [[0, 0.19], [0.1, 0.17], [0.5, 0.165], [0.78, 0.16], [0.88, 0.14], [1, 0.09]]);
          const haus = 1 + 0.09 * Math.sin(u * Math.PI * 2 * 26);
          return base * haus;
        }, 130, 14),
        gutMat
      );
      colon.renderOrder = 4;
      gutGroup.add(colon);

      // الأمعاء الدقيقة (لفّات في وسط البطن، خلف الأبهر قليلاً لإبقاء كيس التمدد مرئياً)
      const si = [];
      const rows = 7, colsN = 5;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < colsN; c++) {
          const cc = (r % 2 === 0) ? c : (colsN - 1 - c);
          const x = -0.64 + (cc / (colsN - 1)) * 1.28;
          const y = 1.06 - r * 0.118 + 0.03 * Math.sin(c * 1.6 + r);
          const z = -0.02 + 0.05 * Math.sin(r * 1.4 + cc * 1.1);
          si.push(V(x, y, z));
        }
      }
      const smallBowel = new T.Mesh(tubeGeo(si, u => 0.072 + 0.008 * Math.sin(u * 60), 170, 8), gutDeepMat);
      smallBowel.renderOrder = 2;
      gutGroup.add(smallBowel);
    }

    /* ------------------------------------------------------------------ */
    /*  6) الأبهر البطني والأبهر الصدري والفروع (دائماً ظاهر)              */
    /* ------------------------------------------------------------------ */
    const arteryGroup = new T.Group();
    scene.add(arteryGroup);

    const TUB = 104, RAD = 22;
    const SAC_Y = 0.42;
    const aortaPts = [
      V(-0.12, 3.42, 0.18), V(-0.16, 3.82, 0.12), V(-0.04, 4.14, -0.02),
      V(0.24, 4.32, -0.2), V(0.4, 4.04, -0.34), V(0.34, 3.45, -0.38),
      V(0.28, 2.7, -0.36), V(0.2, 2.0, -0.28), V(0.12, 1.5, -0.2),
      V(0.06, 1.1, -0.14), V(0.03, 0.55, -0.1), V(0.02, 0.05, -0.09),
      V(0.03, -0.32, -0.08)
    ];
    const aortaCurve = new T.CatmullRomCurve3(aortaPts, false, "catmullrom", 0.45);
    const aortaFrames = aortaCurve.computeFrenetFrames(TUB, false);
    const ringCenter = [], ringN = [], ringB = [];
    for (let i = 0; i <= TUB; i++) {
      ringCenter.push(aortaCurve.getPointAt(i / TUB));
      ringN.push(aortaFrames.normals[i]);
      ringB.push(aortaFrames.binormals[i]);
    }
    let BULGE_U = 0.84, bestD = 1e9;
    for (let i = 0; i <= TUB; i++) {
      const d = Math.abs(ringCenter[i].y - SAC_Y);
      if (d < bestD) { bestD = d; BULGE_U = i / TUB; }
    }
    const BULGE_SIGMA = 0.064;
    const REF_DIA = 2.05, BASE_R = 0.132;

    const aortaGeo = new T.BufferGeometry();
    const aPos = new Float32Array((TUB + 1) * RAD * 3);
    const aCol = new Float32Array((TUB + 1) * RAD * 3);
    aPos.fill(0); aCol.fill(1);
    aortaGeo.setAttribute("position", new T.BufferAttribute(aPos, 3));
    aortaGeo.setAttribute("color", new T.BufferAttribute(aCol, 3));
    {
      const idx = [];
      for (let i = 0; i < TUB; i++) {
        for (let j = 0; j < RAD; j++) {
          const j2 = (j + 1) % RAD;
          const a = i * RAD + j, b = a + RAD;
          idx.push(a, a - j + j2, b, b, a - j + j2, b - j + j2);
        }
      }
      aortaGeo.setIndex(idx);
    }
    const cream = LIN("#ecc78b");
    const crimson = LIN("#a8241c");
    const tmpColor = new T.Color();
    let sacRadius = 0.3, sacStrength = 0.9;

    // النقاط التفاعلية تُعلن قبل أول استدعاء لتحديث الأبهر
    const HOT = [
      { key: "thoracic", label: S.hot.thoracic, pos: V(0.3, 3.2, -0.16), layer: null },
      { key: "visceral", label: S.hot.visceral, pos: V(0.12, 1.56, 0.02), layer: null },
      { key: "infrarenal", label: S.hot.infrarenal, pos: V(0.02, SAC_Y, 0.35), layer: null },
      { key: "bifurcation", label: S.hot.bifurcation, pos: V(0.05, -0.34, 0.04), layer: null },
      { key: "colon", label: S.hot.colon, pos: V(1.0, 0.62, 0.28), layer: "gut" }
    ];

    function updateAorta(diameterCm) {
      const f = Math.max(0.6, diameterCm / REF_DIA);
      for (let i = 0; i <= TUB; i++) {
        const u = i / TUB;
        const g = Math.exp(-0.5 * Math.pow((u - BULGE_U) / BULGE_SIGMA, 2));
        const base = BASE_R * (0.92 + 0.14 * (1 - u) - 0.06 * u);
        const r = base * (1 + (f - 1) * g);
        const strength = clamp((f - 1) * g / 0.95, 0, 1);
        if (i === Math.round(BULGE_U * TUB)) { sacRadius = r; sacStrength = strength; }
        tmpColor.copy(cream).lerp(crimson, strength * 0.94);
        const C = ringCenter[i], N = ringN[i], B = ringB[i];
        for (let j = 0; j < RAD; j++) {
          const a = (j / RAD) * Math.PI * 2;
          const c = Math.cos(a), s = Math.sin(a);
          const nx = c * N.x + s * B.x, ny = c * N.y + s * B.y, nz = c * N.z + s * B.z;
          const k = (i * RAD + j) * 3;
          aPos[k] = C.x + r * nx;
          aPos[k + 1] = C.y + r * ny;
          aPos[k + 2] = C.z + r * nz;
          aCol[k] = tmpColor.r; aCol[k + 1] = tmpColor.g; aCol[k + 2] = tmpColor.b;
        }
      }
      aortaGeo.attributes.position.needsUpdate = true;
      aortaGeo.attributes.color.needsUpdate = true;
      aortaGeo.computeVertexNormals();
      if (HOT[2]) HOT[2].pos.set(0.02, SAC_Y, ringCenter[Math.round(BULGE_U * TUB)].z + sacRadius + 0.05);
    }

    const aortaMat = new T.MeshStandardMaterial({
      vertexColors: true, roughness: 0.4, metalness: 0.04,
      emissive: LIN("#57150e"), emissiveIntensity: 0.18
    });
    const aortaMesh = new T.Mesh(aortaGeo, aortaMat);
    arteryGroup.add(aortaMesh);

    const branchMat = new T.MeshStandardMaterial({
      color: LIN("#e6bf82"), roughness: 0.44, metalness: 0.04,
      emissive: LIN("#38220a"), emissiveIntensity: 0.12
    });

    function addBranch(points, r0, r1, tubular, radial, mat) {
      const g = tubeGeo(points, u => r0 + (r1 - r0) * u, tubular || 24, radial || 10);
      const m = new T.Mesh(g, mat || branchMat);
      arteryGroup.add(m);
      return m;
    }
    function aortaAtY(y) {
      let best = ringCenter[0], bd = 1e9;
      for (let i = 0; i <= TUB; i++) {
        const d = Math.abs(ringCenter[i].y - y);
        if (d < bd) { bd = d; best = ringCenter[i]; }
      }
      return best;
    }

    // الجذع البطني (الثلاثي) والمساريقي العلوي
    {
      const cel = aortaAtY(1.96);
      addBranch([cel, V(cel.x - 0.2, cel.y - 0.05, cel.z + 0.08), V(-0.56, 1.88, 0.02), V(-0.84, 1.78, 0.04)], 0.05, 0.028, 18, 8);
      addBranch([cel, V(cel.x + 0.18, cel.y + 0.02, cel.z - 0.02), V(0.56, 1.98, -0.14), V(0.92, 1.92, -0.14)], 0.05, 0.028, 18, 8);
      addBranch([cel, V(cel.x + 0.06, cel.y + 0.12, cel.z + 0.04), V(0.3, 2.14, 0.0)], 0.04, 0.026, 10, 7);
      const sma = aortaAtY(1.64);
      addBranch([sma, V(0.08, 1.46, 0.04), V(0.02, 1.14, 0.14), V(-0.1, 0.86, 0.2)], 0.055, 0.028, 20, 8);
    }
    // الشريانان الكلويان
    {
      const ren = aortaAtY(1.24);
      addBranch([ren, V(ren.x + 0.42, 1.22, -0.26), V(0.78, 1.12, -0.36)], 0.052, 0.04, 14, 8);
      addBranch([ren, V(ren.x - 0.42, 1.2, -0.26), V(-0.78, 1.04, -0.36)], 0.052, 0.04, 14, 8);
    }
    // التشعب الحرقفي والفروع الحوضية
    const iliacCurves = [];
    {
      const bif = ringCenter[TUB - 1];
      for (let s = -1; s <= 1; s += 2) {
        const pts = [bif, V(s * 0.16, -0.62, -0.06), V(s * 0.38, -0.98, -0.02), V(s * 0.55, -1.36, 0.02)];
        const g = tubeGeo(pts, u => 0.145 - 0.055 * u, 22, 11);
        arteryGroup.add(new T.Mesh(g, branchMat));
        iliacCurves.push(new T.CatmullRomCurve3(pts, false, "catmullrom", 0.5));
        // الفرع الخارجي والداخلي
        addBranch([pts[3], V(s * 0.63, -1.72, 0.08), V(s * 0.66, -2.05, 0.1)], 0.085, 0.05, 12, 8);
        addBranch([pts[3], V(s * 0.42, -1.68, -0.1), V(s * 0.3, -1.98, -0.16)], 0.075, 0.045, 12, 8);
      }
    }
    updateAorta(5.2);

    // هالة نابضة فوق كيس التمدد
    const glowTex = radialTexture([[0, "rgba(255,235,205,.95)"], [0.25, "rgba(255,150,105,.6)"], [0.6, "rgba(255,90,60,.2)"], [1, "rgba(255,80,50,0)"]], 96);
    const sacGlow = new T.Sprite(new T.SpriteMaterial({
      map: glowTex, color: 0xffffff, transparent: true, opacity: 0.3,
      blending: T.AdditiveBlending, depthWrite: false, depthTest: false
    }));
    sacGlow.position.set(0.02, SAC_Y, 0.02);
    sacGlow.renderOrder = 12;
    scene.add(sacGlow);

    // نقاط تدفق الدم على طول الأبهر والأشرطة الحرقفية
    const flowParticles = [];
    {
      const curveIdx = [0, 1, 2];
      for (let i = 0; i < 42; i++) flowParticles.push({ c: 0, u: 0.02 + (i / 42) * 0.95, sp: 0.82 + ((i * 37) % 31) / 100 });
      for (let c = 1; c <= 2; c++) {
        for (let i = 0; i < 9; i++) flowParticles.push({ c: curveIdx[c], u: 0.04 + (i / 9) * 0.9, sp: 0.82 + ((i * 29) % 27) / 100 });
      }
    }
    const flowGeo = new T.BufferGeometry();
    const flowPos = new Float32Array(flowParticles.length * 3);
    flowGeo.setAttribute("position", new T.BufferAttribute(flowPos, 3));
    const flowTex = radialTexture([[0, "rgba(255,255,255,1)"], [0.3, "rgba(255,240,205,.85)"], [0.65, "rgba(255,190,130,.35)"], [1, "rgba(255,160,110,0)"]], 64);
    const flowMat = new T.PointsMaterial({
      map: flowTex, size: 0.11, transparent: true, opacity: 0.9,
      depthWrite: false, depthTest: false, blending: T.AdditiveBlending,
      sizeAttenuation: true, color: 0xffe4b0
    });
    const flowPoints = new T.Points(flowGeo, flowMat);
    flowPoints.frustumCulled = false;
    flowPoints.renderOrder = 14;
    scene.add(flowPoints);
    const flowGold = new T.Color("#ffe4b0");
    const flowCoral = new T.Color("#ff8a63");
    function setFlowPositions() {
      for (let i = 0; i < flowParticles.length; i++) {
        const fp = flowParticles[i];
        const P = fp.c === 0 ? aortaCurve.getPointAt(clamp(fp.u, 0, 1)) : iliacCurves[fp.c - 1].getPointAt(clamp(fp.u, 0, 1));
        flowPos[i * 3] = P.x; flowPos[i * 3 + 1] = P.y; flowPos[i * 3 + 2] = P.z;
      }
      flowGeo.attributes.position.needsUpdate = true;
    }
    setFlowPositions();

    /* ------------------------------------------------------------------ */
    /*  7) النقاط التفاعلية (Hotspots)                                     */
    /* ------------------------------------------------------------------ */
    const hotWrap = document.getElementById("v3dHotspots");
    const hotEls = {};
    if (hotWrap) {
      hotWrap.innerHTML = "";
      HOT.forEach(h => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "hotspot3d";
        b.setAttribute("data-key", h.key);
        b.setAttribute("aria-label", h.label);
        b.innerHTML = '<span class="dot" aria-hidden="true"></span><span class="lbl">' + h.label + "</span>";
        b.addEventListener("click", () => onHotspot(h.key));
        hotWrap.appendChild(b);
        hotEls[h.key] = b;
      });
    }

    let activeKey = null;
    function setActive(key, silent) {
      activeKey = key;
      Object.keys(hotEls).forEach(k => hotEls[k].classList.toggle("active", k === key));
      if (!silent && DATA[key]) {
        infoEl.innerHTML = "<h4>" + DATA[key].title + "</h4><p>" + DATA[key].text + "</p>";
      }
    }
    function onHotspot(key) {
      if (tour.active) {
        const idx = stations.findIndex(s => s.key === key);
        if (idx >= 0) gotoStation(idx, false);
        return;
      }
      setActive(key, false);
      focusHotspot(key);
    }

    /* ------------------------------------------------------------------ */
    /*  الحالة: النبض، الدوران، الحجم، الطبقات، المحاكاة                   */
    /* ------------------------------------------------------------------ */
    const tourBtn = document.getElementById("v3dTourBtn");
    const pulseBtn = document.getElementById("v3dPulseBtn");
    const breathBtn = document.getElementById("v3dBreathBtn");
    const rotateBtn = document.getElementById("v3dRotateBtn");
    const morphBtn = document.getElementById("v3dMorphBtn");
    const layersBtn = document.getElementById("v3dLayersBtn");
    const layersPanel = document.getElementById("v3dLayers");
    const resetBtn = document.getElementById("v3dResetBtn");
    const fullBtn = document.getElementById("v3dFullBtn");
    const pill = document.getElementById("v3dDiameter");
    const hint = document.getElementById("v3dHint");
    const capTitle = document.getElementById("v3dCapTitle");
    const capText = document.getElementById("v3dCapText");
    const progressEl = document.getElementById("v3dProgress");
    const tourNav = document.getElementById("v3dTourNav");
    const pauseBtn = document.getElementById("v3dPause");
    const prevBtn = document.getElementById("v3dPrev");
    const nextBtn = document.getElementById("v3dNext");
    const exitBtn = document.getElementById("v3dExit");
    const stepEl = document.getElementById("v3dStep");

    // عناصر المحاكاة
    const hrInput = document.getElementById("v3dHr");
    const bpInput = document.getElementById("v3dBp");
    const hrOut = document.getElementById("v3dHrOut");
    const bpOut = document.getElementById("v3dBpOut");
    const stressBar = document.getElementById("v3dStressBar");
    const stressFill = stressBar ? stressBar.querySelector("i") : null;
    const stressLbl = document.getElementById("v3dStressLbl");
    const simNote = document.getElementById("v3dSimNote");
    const presetBtns = Array.prototype.slice.call(document.querySelectorAll(".v3d-preset"));

    let pulseOn = !reduceMotion;
    let rotateOn = !reduceMotion;
    let breathingOn = !reduceMotion;
    let isNormal = false;
    let diaTarget = 5.2, diaCur = 5.2;
    const DIA_NORMAL = 2.0, DIA_ANEURYSM = 5.2;

    const sim = { hr: 72, sbp: 120, breathing: breathingOn, pulse: pulseOn, stress: 0, level: "high" };
    const PRESETS = { rest: { hr: 64, sbp: 110 }, stress: { hr: 98, sbp: 160 }, exertion: { hr: 134, sbp: 190 } };

    if (pulseBtn) {
      pulseBtn.setAttribute("aria-pressed", String(pulseOn));
      pulseBtn.classList.toggle("off", !pulseOn);
      pulseBtn.addEventListener("click", () => {
        pulseOn = !pulseOn;
        pulseBtn.setAttribute("aria-pressed", String(pulseOn));
        pulseBtn.classList.toggle("off", !pulseOn);
        sim.pulse = pulseOn;
      });
    }
    if (breathBtn) {
      breathBtn.setAttribute("aria-pressed", String(breathingOn));
      breathBtn.classList.toggle("off", !breathingOn);
      breathBtn.addEventListener("click", () => setBreathing(!breathingOn));
    }
    if (rotateBtn) {
      rotateBtn.setAttribute("aria-pressed", String(rotateOn));
      rotateBtn.classList.toggle("off", !rotateOn);
      rotateBtn.addEventListener("click", () => {
        rotateOn = !rotateOn;
        rotateBtn.setAttribute("aria-pressed", String(rotateOn));
        rotateBtn.classList.toggle("off", !rotateOn);
        controls.autoRotate = rotateOn && !tour.active && !focus;
      });
    }

    function setBreathing(on) {
      breathingOn = !!on;
      sim.breathing = breathingOn;
      if (breathBtn) {
        breathBtn.setAttribute("aria-pressed", String(breathingOn));
        breathBtn.classList.toggle("off", !breathingOn);
      }
    }

    function refreshPill() {
      if (!pill) return;
      if (isNormal) pill.textContent = S.pillNormal;
      else if (Math.abs(diaTarget - DIA_ANEURYSM) < 0.05) pill.textContent = S.pillAneurysm;
      else pill.textContent = S.pillCustom(diaTarget.toFixed(1));
      if (morphBtn) {
        morphBtn.textContent = isNormal ? S.morphToAneurysm : S.morphToNormal;
        morphBtn.title = isNormal ? S.morphTitleAneurysm : S.morphTitleNormal;
      }
    }

    function fillTrack(inp) {
      if (!inp) return;
      const min = parseFloat(inp.min), max = parseFloat(inp.max), v = parseFloat(inp.value);
      inp.style.setProperty("--fill", (clamp((v - min) / (max - min), 0, 1) * 100).toFixed(1) + "%");
    }

    function updateSimUI() {
      const hr = clamp(Math.round(sim.hr), 45, 140);
      const sbp = clamp(Math.round(sim.sbp), 90, 200);
      if (hrInput) { hrInput.value = String(hr); fillTrack(hrInput); }
      if (bpInput) { bpInput.value = String(sbp); fillTrack(bpInput); }
      if (hrOut) hrOut.textContent = S.sim.bpm(hr);
      if (bpOut) bpOut.textContent = S.sim.mmhg(sbp);
      const L = (sbp / 120) * Math.pow(Math.max(diaTarget, 0.5) / 2.0, 1.25);
      const pct = Math.round(clamp(L / 5.2 * 100, 4, 100));
      const lvl = L < 1.55 ? "low" : (L < 3.2 ? "mid" : "high");
      const lvlTxt = lvl === "low" ? S.sim.stressLow : (lvl === "mid" ? S.sim.stressMid : S.sim.stressHigh);
      if (stressBar) {
        stressBar.className = "v3d-stress-bar " + lvl;
        stressBar.setAttribute("aria-valuenow", String(pct));
      }
      if (stressFill) stressFill.style.width = pct + "%";
      if (stressLbl) {
        stressLbl.textContent = lvlTxt;
        stressLbl.className = "lvl-" + lvl;
      }
      if (simNote) simNote.textContent = S.sim.notes[lvl];
      sim.hr = hr; sim.sbp = sbp; sim.stress = pct; sim.level = lvl;
      // لون تدفق الدم يتحول نحو الأحمر مع ارتفاع الضغط
      const t = clamp((sbp - 110) / 80, 0, 1);
      flowMat.color.copy(flowGold).lerp(flowCoral, t);
    }

    function clearPresetSelection() {
      presetBtns.forEach(b => {
        b.classList.remove("on");
        b.setAttribute("aria-pressed", "false");
      });
    }
    function applyPreset(name) {
      const p = PRESETS[name];
      if (!p) return;
      sim.hr = p.hr; sim.sbp = p.sbp;
      presetBtns.forEach(b => {
        const on = b.getAttribute("data-preset") === name;
        b.classList.toggle("on", on);
        b.setAttribute("aria-pressed", String(on));
      });
      updateSimUI();
    }
    function setHeartRate(v) {
      const n = parseFloat(v);
      if (!isFinite(n)) return;
      sim.hr = clamp(n, 45, 140);
      clearPresetSelection();
      updateSimUI();
    }
    function setBloodPressure(v) {
      const n = parseFloat(v);
      if (!isFinite(n)) return;
      sim.sbp = clamp(n, 90, 200);
      clearPresetSelection();
      updateSimUI();
    }
    if (hrInput) hrInput.addEventListener("input", () => setHeartRate(hrInput.value));
    if (bpInput) bpInput.addEventListener("input", () => setBloodPressure(bpInput.value));
    presetBtns.forEach(b => b.addEventListener("click", () => applyPreset(b.getAttribute("data-preset"))));

    function setDiameter(cm, normal) {
      diaTarget = Math.min(8, Math.max(1.9, cm));
      isNormal = !!normal;
      refreshPill();
      updateSimUI();
    }
    if (morphBtn) {
      morphBtn.addEventListener("click", () => {
        if (isNormal) setDiameter(DIA_ANEURYSM, false);
        else setDiameter(DIA_NORMAL, true);
      });
    }

    // مزامنة مع مؤشر «مقياس القطر» في قسم القياس
    const diaRange = document.getElementById("diaRange");
    if (diaRange) {
      diaRange.addEventListener("input", () => {
        const cm = parseFloat(diaRange.value);
        if (!isFinite(cm)) return;
        setDiameter(cm, cm <= 2.2);
      });
    }
    refreshPill();
    updateSimUI();

    // الطبقات
    const layerMap = { torso: skinGroup, spine: boneGroup, kidneys: kidneyGroup, gut: gutGroup, thorax: thoraxGroup };
    if (layersBtn && layersPanel) {
      layersBtn.addEventListener("click", () => {
        const open = layersPanel.hidden;
        layersPanel.hidden = !open;
        layersBtn.setAttribute("aria-expanded", String(open));
      });
      layersPanel.addEventListener("change", (e) => {
        const cb = e.target.closest("input[data-layer]");
        if (!cb) return;
        const g = layerMap[cb.getAttribute("data-layer")];
        if (g) g.visible = cb.checked;
      });
    }

    // إعادة ضبط الكاميرا
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (tour.active) endTour(false);
        focus = null;
        // إعادة الدوران الافتراضي (ما لم يكن المستخدم قد فضّل تقليل الحركة)
        rotateOn = !reduceMotion;
        if (rotateBtn) {
          rotateBtn.setAttribute("aria-pressed", String(rotateOn));
          rotateBtn.classList.toggle("off", !rotateOn);
        }
        camera.position.copy(HOME_POS);
        controls.target.copy(HOME_TARGET);
        controls.autoRotate = rotateOn && !tour.active;
        controls.update();
      });
    }

    // ملء الشاشة
    if (fullBtn) {
      fullBtn.addEventListener("click", () => {
        const el = viewer;
        if (document.fullscreenElement) document.exitFullscreen();
        else if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
        else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
      });
    }

    /* ------------------------------------------------------------------ */
    /*  الجولة الموجّهة (فيديو تفاعلي)                                     */
    /* ------------------------------------------------------------------ */
    const stations = [
      { key: "thoracic", dur: 7200, cam: V(3.2, 4.2, 10.4), target: V(0.12, 3.45, -0.1) },
      { key: "visceral", dur: 8200, cam: V(-5.2, 2.9, 10.6), target: V(0.02, 1.45, 0.0) },
      { key: "infrarenal", dur: 8200, cam: V(3.8, 0.6, 9.2), target: V(0.02, 0.55, 0.05) },
      { key: "infrarenal", dur: 8200, cam: V(-2.1, 0.32, 5.0), target: V(0.02, 0.4, 0.12) },
      { key: "bifurcation", dur: 7200, cam: V(3.2, -1.1, 8.6), target: V(0.02, -0.55, -0.02) },
      { key: "colon", dur: 8200, cam: V(-4.8, 0.9, 11.8), target: V(0.1, 0.8, 0.05) }
    ].map((st, i) => Object.assign(st, S.stations[i]));

    const tour = { active: false, paused: false, idx: 0, t: 0 };
    let focus = null; // تركيز سلس على نقطة تفاعلية { pos, target }

    function ensureAneurysm() {
      if (isNormal || diaTarget < 3.0) setDiameter(DIA_ANEURYSM, false);
    }
    function startTour() {
      tour.active = true; tour.paused = false; tour.idx = 0; tour.t = 0;
      focus = null;
      controls.enabled = false;
      controls.autoRotate = false;
      card.classList.add("tour-on");
      if (tourNav) tourNav.hidden = false;
      if (hint) hint.style.display = "none";
      if (layersPanel) layersPanel.hidden = true;
      if (layersBtn) layersBtn.setAttribute("aria-expanded", "false");
      if (pauseBtn) pauseBtn.textContent = S.pause;
      ensureAneurysm();
      gotoStation(0, true);
    }
    function gotoStation(i, instant) {
      tour.idx = Math.max(0, Math.min(stations.length - 1, i));
      tour.t = 0; tour.paused = false;
      if (pauseBtn) pauseBtn.textContent = S.pause;
      const s = stations[tour.idx];
      if (stepEl) stepEl.textContent = (tour.idx + 1) + " / " + stations.length;
      if (capTitle) capTitle.textContent = s.title;
      if (capText) capText.textContent = s.text;
      if (progressEl) progressEl.style.width = "0%";
      if (s.key === "infrarenal" || s.key === "thoracic") ensureAneurysm();
      setActive(s.key, false);
      if (instant) {
        camera.position.copy(s.cam);
        controls.target.copy(s.target);
        camera.lookAt(controls.target);
      }
    }
    function endTour(finished) {
      tour.active = false; tour.paused = false;
      card.classList.remove("tour-on");
      if (tourNav) tourNav.hidden = true;
      controls.enabled = true;
      controls.autoRotate = rotateOn && !focus;
      if (progressEl) progressEl.style.width = "0%";
      if (finished) infoEl.innerHTML = S.endTour;
    }
    function focusHotspot(key) {
      const idx = stations.findIndex(s => s.key === key);
      if (idx < 0) return;
      const s = stations[idx];
      focus = { pos: s.cam, target: s.target };
      // إيقاف الدوران التلقائي أثناء التركيز على نقطة، ومزامنة زر التدوير
      if (rotateOn) {
        rotateOn = false;
        if (rotateBtn) {
          rotateBtn.setAttribute("aria-pressed", "false");
          rotateBtn.classList.add("off");
        }
      }
      controls.autoRotate = false;
    }

    if (tourBtn) tourBtn.addEventListener("click", startTour);
    if (pauseBtn) pauseBtn.addEventListener("click", () => {
      tour.paused = !tour.paused;
      pauseBtn.textContent = tour.paused ? S.resume : S.pause;
    });
    if (prevBtn) prevBtn.addEventListener("click", () => gotoStation(Math.max(0, tour.idx - 1), false));
    if (nextBtn) nextBtn.addEventListener("click", () => {
      if (tour.idx >= stations.length - 1) endTour(true);
      else gotoStation(tour.idx + 1, false);
    });
    if (exitBtn) exitBtn.addEventListener("click", () => endTour(false));

    controls.addEventListener("start", () => {
      if (focus) {
        focus = null;
        controls.autoRotate = rotateOn && !tour.active;
      }
    });

    /* ------------------------------------------------------------------ */
    /*  إسقاط النقاط على الشاشة                                            */
    /* ------------------------------------------------------------------ */
    const tmpV = new T.Vector3();
    const tmpC = new T.Vector3();
    function updateHotspots() {
      const w = viewer.clientWidth, h = viewer.clientHeight;
      if (!w || !h) return;
      // إخفاء النقاط الأمامية عندما يدور الجسم إلى الخلف
      tmpC.copy(camera.position).sub(controls.target);
      const dist = tmpC.length() || 1;
      const frontness = tmpC.z / dist;
      HOT.forEach(hs => {
        const el = hotEls[hs.key];
        if (!el) return;
        if (hs.layer && layerMap[hs.layer] && !layerMap[hs.layer].visible) {
          el.classList.add("off"); return;
        }
        if (frontness < 0.14) { el.classList.add("off"); return; }
        tmpV.copy(hs.pos).project(camera);
        const on = tmpV.z > -1 && tmpV.z < 1 && Math.abs(tmpV.x) < 0.93 && Math.abs(tmpV.y) < 0.9;
        el.classList.toggle("off", !on);
        if (!on) return;
        el.style.transform = "translate(" + ((tmpV.x * 0.5 + 0.5) * w).toFixed(1) + "px," +
          ((-tmpV.y * 0.5 + 0.5) * h).toFixed(1) + "px) translate(-50%,-50%)";
      });
    }

    /* ------------------------------------------------------------------ */
    /*  القياس والاستجابة للحجم                                            */
    /* ------------------------------------------------------------------ */
    let inView = true;
    function resize() {
      const w = viewer.clientWidth, h = viewer.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    if ("ResizeObserver" in window) new ResizeObserver(resize).observe(viewer);
    window.addEventListener("resize", resize);
    resize();

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(entries => {
        entries.forEach(en => { inView = en.isIntersecting; });
      }, { threshold: 0.02 }).observe(viewer);
    }

    document.addEventListener("fullscreenchange", () => setTimeout(resize, 80));
    document.addEventListener("webkitfullscreenchange", () => setTimeout(resize, 80));

    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); fail("context lost"); });

    // إظهار تلميح الاستخدام ثم إخفاؤه تدريجياً
    setTimeout(() => { if (hint && !tour.active) hint.classList.add("fade"); }, 7000);

    /* ------------------------------------------------------------------ */
    /*  حلقة الرسم                                                         */
    /* ------------------------------------------------------------------ */
    const clock = new T.Clock();
    const desiredPos = new T.Vector3();
    const desiredTarget = new T.Vector3();
    let beatPhase = 0, breathPhase = 0;

    function beat(ph) {
      const a = Math.exp(-Math.pow((ph - 0.12) / 0.058, 2));
      const b = 0.42 * Math.exp(-Math.pow((ph - 0.33) / 0.08, 2));
      return a + b;
    }

    function frame() {
      requestAnimationFrame(frame);
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;
      if (document.hidden) return;

      // ---- النبض ومحاكاة القلب ----
      beatPhase = (beatPhase + dt * sim.hr / 60) % 1;
      const press = sim.sbp / 120;
      const pRaw = pulseOn ? beat(beatPhase) : 0;
      const pAmp = pRaw * (0.72 + 0.28 * Math.min(1.8, press));

      const s = 1 + 0.042 * pAmp;
      arteryGroup.scale.set(s, 1 + 0.006 * pAmp, s + 0.012 * pAmp);
      aortaMat.emissiveIntensity = 0.16 + 0.5 * pAmp + 0.1 * Math.max(0, press - 1);
      heartGroup.scale.setScalar(1 + 0.075 * pAmp);
      heartMat.emissiveIntensity = 0.3 + 0.5 * pAmp;
      redLight.intensity = 0.22 + (0.6 + 0.55 * Math.min(press, 1.7)) * pAmp;

      // هالة كيس التمدد
      const glowBase = 0.62 + 1.9 * sacRadius + 0.18 * Math.max(0, press - 1);
      sacGlow.scale.setScalar(glowBase * (1 + 0.16 * pAmp));
      sacGlow.material.opacity = clamp(0.04 + 0.17 * sacStrength + 0.3 * pAmp * (0.25 + sacStrength), 0, 0.62);
      sacGlow.position.set(0.02, SAC_Y, ringCenter[Math.round(BULGE_U * TUB)].z + 0.04);

      // ---- التنفس ----
      if (sim.breathing) breathPhase = (breathPhase + dt / 4.8) % 1;
      const b = sim.breathing ? 0.5 - 0.5 * Math.cos(breathPhase * Math.PI * 2) : 0;
      lungsPivot.g.scale.set(1 + 0.03 * b, 1 + 0.07 * b, 1 + 0.045 * b);
      ribsPivot.g.scale.set(1 + 0.014 * b, 1 + 0.008 * b, 1 + 0.02 * b);
      diaphragm.position.y = DIA_BASE_Y - 0.15 * b;
      diaphragm.scale.set(1.22, 0.36 * (1 - 0.26 * b), 0.76);
      heartGroup.position.y = 3.32 - 0.03 * b;

      // ---- نقاط تدفق الدم ----
      flowPoints.visible = pulseOn;
      if (pulseOn) {
        const flowStep = dt * (sim.hr / 72) * 0.16;
        for (let i = 0; i < flowParticles.length; i++) {
          const fp = flowParticles[i];
          fp.u += flowStep * fp.sp;
          if (fp.u > 1) fp.u -= 1;
        }
        setFlowPositions();
        const camDist = camera.position.distanceTo(controls.target);
        flowMat.size = clamp(camDist * 0.0072, 0.032, 0.105);
        flowMat.opacity = 0.6 + 0.32 * pRaw;
      }

      // ---- تغيّر حجم التمدد بسلاسة ----
      if (Math.abs(diaTarget - diaCur) > 0.002) {
        diaCur += (diaTarget - diaCur) * Math.min(1, dt * 5.5);
        if (Math.abs(diaTarget - diaCur) < 0.003) diaCur = diaTarget;
        updateAorta(diaCur);
        refreshPill();
      }

      // ---- الجولة الموجّهة / التركيز على نقطة ----
      if (tour.active) {
        const st = stations[tour.idx];
        const k = 1 - Math.exp(-dt * 2.0);
        desiredPos.copy(st.cam);
        desiredTarget.copy(st.target);
        camera.position.lerp(desiredPos, k);
        controls.target.lerp(desiredTarget, k);
        camera.lookAt(controls.target);
        if (!tour.paused) {
          tour.t += dt;
          const pr = Math.min(1, tour.t / st.dur);
          if (progressEl) progressEl.style.width = (pr * 100).toFixed(1) + "%";
          if (pr >= 1) {
            if (tour.idx < stations.length - 1) gotoStation(tour.idx + 1, false);
            else endTour(true);
          }
        }
      } else {
        if (focus) {
          const k = 1 - Math.exp(-dt * 2.8);
          camera.position.lerp(focus.pos, k);
          controls.target.lerp(focus.target, k);
          if (camera.position.distanceTo(focus.pos) < 0.14 && controls.target.distanceTo(focus.target) < 0.08) {
            focus = null;
            controls.autoRotate = rotateOn && !tour.active;
          }
        }
        controls.update();
      }

      if (!inView) return;
      renderer.render(scene, camera);
      updateHotspots();
    }

    // حالة البداية
    if (infoEl) infoEl.innerHTML = DEFAULT_INFO;
    requestAnimationFrame(frame);

    // للاختبار والتشخيص
    window.KH_ANATOMY3D = {
      scene, camera, controls, renderer,
      stations, tour,
      setDiameter, startTour, endTour, gotoStation,
      layers: layerMap,
      sim,
      setHeartRate, setBloodPressure, setBreathing, applyPreset, focusHotspot,
      groups: { skin: skinGroup, bones: boneGroup, thorax: thoraxGroup, kidneys: kidneyGroup, gut: gutGroup, arteries: arteryGroup },
      hotspots: HOT
    };
  }
})();
