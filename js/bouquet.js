
export function createBouquet(THREE, scene) {
  const group = new THREE.Group();
  scene.add(group);

  const blocks = [];

  const C = {
    pink: 0xe85d9e,
    lightPink: 0xffb5d5,
    darkPink: 0xa92e68,
    white: 0xfffdf8,
    yellow: 0xffbd35,
    green: 0x477d53,
    leaf: 0x78b879,
    darkGreen: 0x315d40,
    paper: 0xfff1df,
    paperPink: 0xe9a8c5,
    ribbon: 0xd93683,
    ribbonLight: 0xff9bc5,
    ribbonDark: 0x9e2058
  };

  const materials = {};

  function mat(color) {
    if (!materials[color]) {
      materials[color] = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.76
      });
    }
    return materials[color];
  }

  const boxGeometry = new THREE.BoxGeometry(0.14, 0.14, 0.10);
  const petalGeometry = new THREE.BoxGeometry(0.19, 0.125, 0.075);
  const leafGeometry = new THREE.BoxGeometry(0.29, 0.11, 0.065);

  const studGeometry = new THREE.CylinderGeometry(
    0.031, 0.031, 0.025, 10
  );

  function vec(x, y, z) {
    return new THREE.Vector3(x, y, z);
  }

  function block(
    position, color, delay, normal, size = 1,
    geometry = boxGeometry, twist = 0
  ) {
    const mesh = new THREE.Mesh(geometry, mat(color));
    mesh.position.copy(position);
    mesh.scale.setScalar(0);

    const direction = normal
      ? normal.clone().normalize()
      : vec(0, 0, 1);

    mesh.quaternion.setFromUnitVectors(
      vec(0, 0, 1),
      direction
    );

    mesh.rotateZ(twist);

    const stud = new THREE.Mesh(studGeometry, mat(color));
    stud.rotation.x = Math.PI / 2;
    stud.position.z =
      geometry === petalGeometry ? 0.043 :
      geometry === leafGeometry ? 0.038 : 0.057;

    mesh.add(stud);

    group.add(mesh);
    blocks.push({ mesh, delay, size });

    return mesh;
  }

  // KOORDINAT KUBAH BUNGA
  function surface(phi, theta, radius = 1.65) {
    const normal = vec(
      Math.cos(phi) * Math.sin(theta),
      Math.sin(phi),
      Math.cos(phi) * Math.cos(theta)
    ).normalize();

    const position = vec(
      radius * normal.x,
      0.75 + radius * normal.y,
      radius * normal.z
    );

    return { position, normal };
  }

  // MEMBUAT BUNGA
  function flower(phi, theta, type, delay, size = 1, radius = 1.65) {
    const { position, normal } = surface(phi, theta, radius);

    const right = vec(
      Math.cos(theta), 0, -Math.sin(theta)
    ).normalize();

    const up = new THREE.Vector3()
      .crossVectors(normal, right)
      .normalize();

    function petal(dx, dy, depth, color, d, scale = 1, twist = 0) {
      const p = position.clone()
        .addScaledVector(right, dx * size)
        .addScaledVector(up, dy * size)
        .addScaledVector(normal, depth);

      block(p, color, d, normal, size * scale, petalGeometry, twist);
    }

    function center(depth, color, d, scale = 0.72) {
      const p = position.clone().addScaledVector(normal, depth);
      block(p, color, d, normal, size * scale);
    }

    if (type === "daisy") {
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;

        petal(
          Math.cos(a) * 0.19,
          Math.sin(a) * 0.19,
          0.035,
          C.white,
          delay + i * 0.025,
          0.82,
          a
        );
      }

      center(0.105, C.yellow, delay + 0.25, 0.76);
      center(0.17, C.yellow, delay + 0.32, 0.42);

    } else {
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;

        petal(
          Math.cos(a) * 0.17,
          Math.sin(a) * 0.17,
          0.045,
          i % 2 === 0 ? C.pink : C.lightPink,
          delay + i * 0.025,
          0.88,
          a
        );
      }

      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * 2 / 5 + Math.PI / 5;

        petal(
          Math.cos(a) * 0.085,
          Math.sin(a) * 0.085,
          0.13,
          i % 2 === 0 ? C.pink : C.darkPink,
          delay + 0.28 + i * 0.025,
          0.66,
          a
        );
      }

      center(0.205, C.darkPink, delay + 0.43, 0.62);
      center(0.265, C.pink, delay + 0.49, 0.34);
    }
  }

  // LAPISAN DASAR BAGIAN DALAM KUBAH
  let coreDelay = 0.15;

  for (let row = 0; row < 9; row++) {
    const phi = 0.08 + row * 0.155;
    const count = 18 + Math.round(Math.sin(phi) * 12);

    for (let i = 0; i < count; i++) {
      const theta = i * Math.PI * 2 / count + row * 0.11;

      const { position, normal } = surface(
        phi, theta, 1.30
      );

      const color = (i + row) % 5 === 0
        ? C.leaf
        : (i + row) % 2 === 0
          ? C.green
          : C.darkGreen;

      block(position, color, coreDelay, normal, 0.72);
      coreDelay += 0.012;
    }
  }

  // LAPISAN BUNGA TENGAH
  let middleDelay = 0.45;

  const middleRings = [
    { phi: 0.12, count: 17 },
    { phi: 0.39, count: 21 },
    { phi: 0.67, count: 23 },
    { phi: 0.95, count: 21 },
    { phi: 1.22, count: 16 },
    { phi: 1.43, count: 9 }
  ];

  middleRings.forEach((ring, row) => {
    for (let i = 0; i < ring.count; i++) {
      const theta =
        i * Math.PI * 2 / ring.count + row * 0.16;

      flower(
        ring.phi,
        theta,
        (i + row) % 2 === 0 ? "daisy" : "rose",
        middleDelay,
        0.62,
        1.47
      );

      middleDelay += 0.075;
    }
  });

  // LAPISAN LUAR: BUNGA UTAMA
  let outerDelay = 0.8;

  const outerRings = [
    { phi: 0.06, count: 19 },
    { phi: 0.31, count: 22 },
    { phi: 0.57, count: 24 },
    { phi: 0.83, count: 22 },
    { phi: 1.09, count: 18 },
    { phi: 1.34, count: 11 },
    { phi: 1.49, count: 6 }
  ];

  outerRings.forEach((ring, row) => {
    for (let i = 0; i < ring.count; i++) {
      const theta =
        i * Math.PI * 2 / ring.count + (row % 2) * 0.13;

      const type = (i + row) % 2 === 0
        ? "rose"
        : "daisy";

      flower(
        ring.phi,
        theta,
        type,
        outerDelay,
        row < 2 ? 0.82 : 0.88,
        1.67
      );

      outerDelay += 0.085;
    }
  });

  // DAUN DI ANTARA BUNGA
  // Lebih sedikit, lebih lebar, dan menyebar.
  let leafDelay = outerDelay + 0.2;

  for (let row = 0; row < 3; row++) {
    const phi = 0.22 + row * 0.30;
    const count = 13;

    for (let i = 0; i < count; i++) {
      const theta =
        i * Math.PI * 2 / count + row * 0.21;

      const { position, normal } = surface(
        phi, theta, 1.57
      );

      const right = vec(
        Math.cos(theta), 0, -Math.sin(theta)
      ).normalize();

      const up = new THREE.Vector3()
        .crossVectors(normal, right)
        .normalize();

      const side = i % 2 === 0 ? 1 : -1;

      const leafPosition = position.clone()
        .addScaledVector(right, side * 0.10)
        .addScaledVector(up, (i % 3 - 1) * 0.055)
        .addScaledVector(normal, 0.045);

      block(
        leafPosition,
        i % 4 === 0 ? C.leaf : C.green,
        leafDelay,
        normal,
        0.78,
        leafGeometry,
        side * 0.30
      );

      leafDelay += 0.045;
    }
  }

  // DAUN BAGIAN BAWAH KUBAH
  // Tidak lagi membentuk cincin hijau yang tebal.
  for (let i = 0; i < 20; i++) {
    const theta = i * Math.PI * 2 / 20;

    const { position, normal } = surface(
      0.025, theta, 1.56
    );

    const right = vec(
      Math.cos(theta), 0, -Math.sin(theta)
    ).normalize();

    const leafPosition = position.clone()
      .addScaledVector(right, i % 2 === 0 ? -0.07 : 0.07)
      .addScaledVector(normal, 0.035);

    block(
      leafPosition,
      i % 4 === 0 ? C.leaf : C.darkGreen,
      leafDelay,
      normal,
      0.72,
      leafGeometry,
      (i % 2 === 0 ? -1 : 1) * 0.24
    );

    leafDelay += 0.025;
  }

  // PEMBUNGKUS KERTAS BERBENTUK KERUCUT
  let paperDelay = leafDelay + 0.6;

  // Lapisan dasar kertas 3D agar tidak terlihat berlubang.
  const paperShell = new THREE.Mesh(
  new THREE.CylinderGeometry(
    1.08, 0.50, 2.08, 64, 1, true
  ),
    new THREE.MeshStandardMaterial({
      color: C.paper,
      roughness: 0.9,
      side: THREE.DoubleSide
    })
  );

  paperShell.position.y = -0.79;
  paperShell.scale.setScalar(0);
  group.add(paperShell);

  blocks.push({
    mesh: paperShell,
    delay: paperDelay,
    size: 1
  });

  for (let row = 0; row < 17; row++) {
    const y = 0.25 - row * 0.13;
    const radius = 1.08 - row * 0.035;

    for (let i = 0; i < 56; i++) {
      const angle = i * Math.PI * 2 / 56;

      const normal = vec(
        Math.cos(angle), 0.22, Math.sin(angle)
      ).normalize();

      block(
        vec(
          Math.cos(angle) * radius,
          y,
          Math.sin(angle) * radius
        ),
        (i + row) % 7 === 0
          ? C.paperPink
          : C.paper,
        paperDelay,
        normal,
        0.92
      );

      paperDelay += 0.009;
    }
  }

  // LAPISAN DALAM KERTAS
  for (let row = 0; row < 12; row++) {
    const y = 0.15 - row * 0.15;
    const radius = 0.88 - row * 0.032;

    for (let i = 0; i < 40; i++) {
      const angle = i * Math.PI * 2 / 40;

      block(
        vec(
          Math.cos(angle) * radius,
          y,
          Math.sin(angle) * radius
        ),
        (i + row) % 9 === 0
          ? C.paperPink
          : C.paper,
        paperDelay + 0.1,
        vec(Math.cos(angle), 0.2, Math.sin(angle)),
        0.75
      );
    }
  }

  // PENGHUBUNG KEPALA BUNGA DAN PEMBUNGKUS
  let bridgeDelay = paperDelay + 0.2;

  for (let row = 0; row < 5; row++) {
    const t = row / 4;
    const y = 0.78 - t * 0.48;
    const radius = 1.43 - t * 0.35;
    const count = 44;

    for (let i = 0; i < count; i++) {
      const angle = i * Math.PI * 2 / count;
      let color;

      if (row === 0) {
        color = i % 3 === 0 ? C.leaf : C.darkGreen;
      } else if (row === 1) {
        color = i % 4 === 0 ? C.green : C.darkGreen;
      } else if (row === 2) {
        color = i % 4 === 0 ? C.paperPink : C.paper;
      } else {
        color = i % 4 === 0 ? C.paperPink : C.paper;
      }

      block(
        vec(
          Math.cos(angle) * radius,
          y,
          Math.sin(angle) * radius
        ),
        color,
        bridgeDelay,
        vec(Math.cos(angle), 0.18, Math.sin(angle)),
        0.72
      );

      bridgeDelay += 0.012;
    }
  }

  // LIPATAN KERTAS DEPAN
  paperDelay = bridgeDelay;

  for (let row = 0; row < 4; row++) {
    const y = 0.12 - row * 0.22;
    const width = 0.90 - row * 0.12;

    for (let i = -3; i <= 3; i++) {
      block(
        vec(
          i * width / 3,
          y,
          1.02 - row * 0.03
        ),
        row % 2 === 0 ? C.paperPink : C.paper,
        paperDelay,
        vec(0, 0, 1),
        0.95
      );

      paperDelay += 0.02;
    }
  }

  // PITA MELINGKARI LEHER PEMBUNGKUS
  for (let i = 0; i < 48; i++) {
    const angle = i * Math.PI * 2 / 48;

    block(
      vec(
        Math.cos(angle) * 0.61,
        -1.55,
        Math.sin(angle) * 0.61
      ),
      C.ribbon,
      paperDelay,
      vec(Math.cos(angle), 0, Math.sin(angle)),
      0.8
    );

    paperDelay += 0.012;
  }
 
  
  // PITA LEGO - LOOP LEBIH RAPI DAN SIMPUL MENONJOL
 const bowY = -1.52;
const bowZ = 0.78;

  function makeBowLoop(side) {
    const centerX = side * 0.43;
    const rx = 0.39;
    const ry = 0.25;
    const segments = 24;

    // Lengkungan luar
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * Math.PI * 2;

      const x = centerX + rx * Math.cos(a);
      const y = bowY + ry * Math.sin(a);

      const tangent = Math.atan2(
        ry * Math.cos(a),
        -rx * Math.sin(a)
      );

      block(
        vec(x, y, bowZ),
        i % 5 === 0 ? C.ribbon : C.ribbonLight,
        paperDelay + 0.5 + i * 0.025,
        vec(0, 0, 1),
        0.95,
        petalGeometry,
        tangent
      );
    }

    // Lipatan dalam yang lebih halus
    for (let i = 0; i < 5; i++) {
      const t = i / 4;

      block(
        vec(
          centerX - side * (0.24 - t * 0.08),
          bowY + (t - 0.5) * 0.12,
          bowZ + 0.045
        ),
        C.ribbon,
        paperDelay + 1.1 + i * 0.035,
        vec(0, 0, 1),
        0.72,
        petalGeometry,
        side * 0.12
      );
    }
  }

  makeBowLoop(-1);
  makeBowLoop(1);

  // SIMPUL TENGAH
block(
  vec(0, bowY, bowZ + 0.08),
  C.ribbonDark,
  paperDelay + 1.4,
  vec(0, 0, 1),
  1.35
);

block(
  vec(0, bowY, bowZ + 0.13),
  C.ribbon,
  paperDelay + 1.5,
  vec(0, 0, 1),
  0.95
);

  // EKOR PITA LEBIH PANJANG DAN MENYERONG
  for (const side of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const t = i / 6;

      block(
        vec(
          side * (0.12 + t * 0.20),
          bowY - 0.20 - t * 0.38,
          bowZ + 0.06
        ),
        i % 3 === 0 ? C.ribbonDark : C.ribbon,
        paperDelay + 1.6 + i * 0.04,
        vec(0, 0, 1),
        0.82,
        petalGeometry,
        side * 0.16
      );
    }
  }

  // ANIMASI BUKET
  // Semua jeda dipadatkan secara proporsional agar buket selesai dalam 8 detik.
  const maxDelay = Math.max(...blocks.map(item => item.delay), 1);
  const delayScale = 7.7 / maxDelay;

  return {
    group,
    blocks,

    reset() {
      blocks.forEach(item => {
        item.mesh.scale.setScalar(0);
      });
    },

    update(time, startTime) {
      let finished = true;

      blocks.forEach(item => {
        const progress = Math.max(
          0,
          Math.min(
            1,
            (time - startTime - item.delay * delayScale * 1000) / 300
          )
        );

        const eased = 1 - Math.pow(1 - progress, 3);
        item.mesh.scale.setScalar(item.size * eased);

        if (progress < 1) {
          finished = false;
        }
      });

      return finished;
    }
  };
}
