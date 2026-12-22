// 2D Türkiye haritası: il çizimi ve il verileri
import * as THREE from 'three';

// Kendi fiziki haritan. BOUNDS = görselin kenarlarının denk geldiği boylam/enlemler.
// İller görsele tam oturmazsa bu 4 sayıyı değiştir.
export const TR_PHYSICAL_FILE = './turkey_physical_map.jpg';
const BOUNDS = { west: 25.5, east: 45.0, south: 35.5, north: 42.5 };

const K = 18, LON0 = 35.25, LAT0 = 39, COS = Math.cos(39 * Math.PI / 180);
const xy = (lon, lat) => [(lon - LON0) * COS * K, (lat - LAT0) * K];

// Plaka,İl,Nüfus(bin),Sıcaklık°C,Yağış mm,Ort. rakım m,İklim  (değerler yaklaşıktır)
const RAW = `1,Adana,2280,19.3,670,200,A;2,Adıyaman,611,17.4,700,700,D;3,Afyon,752,11.3,420,1100,I;4,Ağrı,511,6.3,520,2000,S;5,Amasya,340,13.7,460,700,I
6,Ankara,5864,12,400,1000,I;7,Antalya,2722,18.7,1060,900,A;8,Artvin,169,12.2,720,1800,K;9,Aydın,1166,17.7,650,350,A;10,Balıkesir,1276,14.6,590,350,G
11,Bilecik,228,12.5,450,600,G;12,Bingöl,282,12.2,950,1700,S;13,Bitlis,360,9.6,1200,2000,S;14,Bolu,326,10.6,550,1100,K;15,Burdur,276,13.3,420,1200,I
16,Bursa,3239,14.6,710,500,G;17,Çanakkale,569,15.1,620,250,G;18,Çankırı,200,11.3,400,1100,I;19,Çorum,521,10.8,440,950,I;20,Denizli,1061,16.4,560,850,A
21,Diyarbakır,1834,15.9,490,750,D;22,Edirne,421,13.8,600,100,G;23,Elazığ,604,13.1,410,1300,S;24,Erzincan,241,11,380,1900,S;25,Erzurum,745,5.7,430,2000,S
26,Eskişehir,922,11,360,950,I;27,Gaziantep,2193,15.4,570,750,D;28,Giresun,456,14.6,1280,1200,K;29,Gümüşhane,143,9.8,460,2000,K;30,Hakkari,288,10.4,750,2400,S
31,Hatay,1562,18.3,1120,400,A;32,Isparta,446,12.3,550,1400,I;33,Mersin,1954,19.4,610,1000,A;34,İstanbul,15702,14.7,820,100,G;35,İzmir,4493,18,710,300,A
36,Kars,272,4.9,500,2000,S;37,Kastamonu,382,10,480,1100,K;38,Kayseri,1452,10.6,390,1500,I;39,Kırklareli,377,13.3,580,250,G;40,Kırşehir,245,11.6,380,1100,I
41,Kocaeli,2130,15,820,250,G;42,Konya,2330,11.7,330,1100,I;43,Kütahya,576,10.9,560,1100,I;44,Malatya,750,13.9,380,1300,S;45,Manisa,1476,16.9,730,400,A
46,Kahramanmaraş,1134,17,720,1100,A;47,Mardin,896,16.3,650,800,D;48,Muğla,1082,15.1,1200,500,A;49,Muş,392,9.8,760,1700,S;50,Nevşehir,318,10.8,420,1200,I
51,Niğde,373,11.2,340,1500,I;52,Ordu,771,14.4,1040,900,K;53,Rize,347,14.4,2300,1500,K;54,Sakarya,1111,14.6,850,200,K;55,Samsun,1382,14.6,720,400,K
56,Siirt,336,16.2,690,1100,D;57,Sinop,227,14.3,690,500,K;58,Sivas,637,9.2,440,1500,I;59,Tekirdağ,1187,14.1,590,150,G;60,Tokat,613,12.5,440,1000,I
61,Trabzon,822,14.7,820,1100,K;62,Tunceli,87,12.9,870,1800,S;63,Şanlıurfa,2238,18.6,450,550,D;64,Uşak,375,12.6,550,900,I;65,Van,1118,9.4,390,2200,S
66,Yozgat,413,9.2,580,1300,I;67,Zonguldak,591,13.7,1230,500,K;68,Aksaray,439,12.2,350,1100,I;69,Bayburt,84,7.1,450,2000,S;70,Karaman,263,12,340,1300,I
71,Kırıkkale,283,12.6,380,850,I;72,Batman,655,16.4,490,700,D;73,Şırnak,571,14.9,700,1400,D;74,Bartın,207,12.8,1040,400,K;75,Ardahan,91,3.9,560,2100,S
76,Iğdır,207,12.3,260,1200,S;77,Yalova,308,14.7,750,250,G;78,Karabük,250,13.3,490,800,K;79,Kilis,155,17.3,500,650,D;80,Osmaniye,561,18.3,820,500,A
81,Düzce,412,13.4,830,500,K`;

const DATA = new Map(RAW.split(/[;\n]/).map((r) => {
  const [plate, name, pop, temp, rain, elev, clim] = r.split(',');
  return [name, { plate: +plate, name, pop: +pop * 1000, temp: +temp, rain: +rain, elev: +elev, clim }];
}));

const CLIMATES = {
  A: ['Akdeniz', '#f97316'], K: ['Karadeniz', '#15803d'], G: ['Marmara Geçiş', '#84cc16'],
  I: ['İç Karasal', '#eab308'], S: ['Sert Karasal', '#38bdf8'], D: ['Güneydoğu Karasal', '#dc2626']
};

const REGIONS = {
  Marmara: [10, 11, 16, 17, 22, 34, 39, 41, 54, 59, 77],
  Ege: [3, 9, 20, 35, 43, 45, 48, 64],
  Akdeniz: [1, 7, 15, 31, 32, 33, 46, 80],
  'İç Anadolu': [6, 18, 26, 38, 40, 42, 50, 51, 58, 66, 68, 70, 71],
  Karadeniz: [5, 8, 14, 19, 28, 29, 37, 52, 53, 55, 57, 60, 61, 67, 69, 74, 78, 81],
  'Güneydoğu Anadolu': [2, 21, 27, 47, 56, 63, 72, 73, 79]
};
const CENTERS = { Kocaeli: 'İzmit', Sakarya: 'Adapazarı', Hatay: 'Antakya' };

export const TR_LEGENDS = {
  temperature: ['İllerin Ortalama Sıcaklığı', '#2563eb,#22c55e,#facc15,#dc2626', '4°C', '12°C', '20°C'],
  mountain: ['İllerin Yükseltisi', '#4d7c0f,#ca8a04,#78350f', 'Alçak', 'Orta', 'Yüksek'],
  climate: ['Türkiye İklim Tipleri', Object.values(CLIMATES).map((c, i) => `${c[1]} ${i * 100 / 6}% ${(i + 1) * 100 / 6}%`).join(','), 'Akdeniz · Karadeniz · Marmara', '', 'İç · Sert · Güneydoğu'],
  rainfall: ['İllerin Yıllık Yağışı', '#eab308,#22c55e,#06b6d4,#1d4ed8', '300 mm', '750 mm', '1200+ mm'],
  physical: ['Türkiye Fiziki Harita', '#3f6212,#a3a35c,#b45309,#e5e7eb', 'Ova', 'Plato', 'Dağ']
};

function ringArea(r) {
  let a = 0;
  for (let i = 0; i < r.length - 1; i++) a += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1];
  return Math.abs(a) / 2;
}

export async function buildTurkey(theme) {
  const res = await fetch('./tr_iller.json');
  if (!res.ok) throw new Error('tr_iller.json bulunamadı');
  const group = new THREE.Group();
  const meshes = [], borders = [];

  for (const { name: geoName, polygons } of await res.json()) {
    const p = DATA.get(geoName);
    const shapes = [], lines = [];
    let areaDeg = 0, latSum = 0, latN = 0;

    for (const poly of polygons) {
      const toVec = (ring) => ring.slice(0, -1).map(([lon, lat]) => new THREE.Vector2(...xy(lon, lat)));
      const shape = new THREE.Shape(toVec(poly[0]));
      shape.holes = poly.slice(1).map((h) => new THREE.Path(toVec(h)));
      shapes.push(shape);
      poly.forEach((ring, i) => {
        areaDeg += (i ? -1 : 1) * ringArea(ring);
        for (let j = 0; j < ring.length - 1; j++) {
          lines.push(...xy(...ring[j]), 1.75, ...xy(...ring[j + 1]), 1.75);
        }
      });
      for (const [, lat] of poly[0]) { latSum += lat; latN++; }
    }
    const latDeg = latSum / latN;

    const geo = new THREE.ShapeGeometry(shapes);
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const lon = pos.getX(i) / (COS * K) + LON0, lat = pos.getY(i) / K + LAT0;
      uv.setXY(i, (lon - BOUNDS.west) / (BOUNDS.east - BOUNDS.west), (lat - BOUNDS.south) / (BOUNDS.north - BOUNDS.south));
    }
    geo.translate(0, 0, 1.6);
    geo.computeBoundingBox();

    const borderGeo = new THREE.BufferGeometry();
    borderGeo.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3));
    const borderLines = new THREE.LineSegments(borderGeo, new THREE.LineBasicMaterial({
      color: theme.countryBorder, transparent: true, opacity: 0.75
    }));
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      color: theme.countryBase, roughness: 0.55, metalness: 0.15
    }));
    mesh.add(borderLines);

    const high = Math.min(1, p.elev / 2200);
    const region = Object.keys(REGIONS).find((k) => REGIONS[k].includes(p.plate)) || 'Doğu Anadolu';
    const name = geoName === 'Afyon' ? 'Afyonkarahisar' : geoName;
    mesh.userData = {
      name,
      rawName: `Plaka ${String(p.plate).padStart(2, '0')}`,
      plate: p.plate,
      flagCode: null,
      centerDir: new THREE.Vector3(0, 0, 1),
      center2D: geo.boundingBox.getCenter(new THREE.Vector3()),
      geometry2D: geo, geometry3D: geo,
      borderGeo2D: borderGeo, borderGeo3D: borderGeo, borderLines,
      latDeg,
      baseColor: new THREE.Color(theme.countryBase),
      hoverColor: new THREE.Color(theme.countryHover),
      mountainFactor: 1 + p.elev / 2500,
      mountainColor: new THREE.Color('#4d7c0f').lerp(new THREE.Color('#ca8a04'), Math.min(1, high * 2))
        .lerp(new THREE.Color('#78350f'), Math.max(0, high * 2 - 1)),
      avgTemp: p.temp,
      tempColor: new THREE.Color().setHSL(0.62 * (1 - THREE.MathUtils.clamp((p.temp - 4) / 16, 0, 1)), 0.82, 0.5),
      rainfallMm: p.rain,
      rainfallColor: new THREE.Color().setHSL(0.13 + 0.5 * THREE.MathUtils.clamp((p.rain - 300) / 900, 0, 1), 0.82, 0.48),
      climateLabel: CLIMATES[p.clim][0],
      climateColor: new THREE.Color(CLIMATES[p.clim][1]),
      physicalColor: new THREE.Color('#4d7c0f').lerp(new THREE.Color('#a16207'), high),
      capital: CENTERS[name] || name,
      region: `${region} Bölgesi`,
      population: p.pop,
      areaKm2: areaDeg * 111.32 * 111.32 * Math.cos(latDeg * Math.PI / 180),
      forestPct: null,
      officialSource: 'Yaklaşık değerler',
      targetScale: 1, currentScale: 1
    };
    group.add(mesh);
    meshes.push(mesh);
    borders.push(borderLines);
  }
  meshes.sort((a, b) => a.userData.name.localeCompare(b.userData.name, 'tr'));

  // Paralel ve meridyenler (1° aralıkla)
  const grid = new THREE.Group();
  const pts = [];
  for (let lon = 26; lon <= 45; lon++) pts.push(...xy(lon, 35.5), 2, ...xy(lon, 42.5), 2);
  for (let lat = 36; lat <= 42; lat++) pts.push(...xy(25.5, lat), 2, ...xy(45, lat), 2);
  const gridGeo = new THREE.BufferGeometry();
  gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  grid.add(new THREE.LineSegments(gridGeo, new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.6 })));

  // Fiziki görselin altlığı
  const [x1, y1] = xy(BOUNDS.west, BOUNDS.south), [x2, y2] = xy(BOUNDS.east, BOUNDS.north);
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(x2 - x1, y2 - y1));
  plane.position.set((x1 + x2) / 2, (y1 + y2) / 2, -0.2);

  return { group, meshes, borders, grid, plane };
}