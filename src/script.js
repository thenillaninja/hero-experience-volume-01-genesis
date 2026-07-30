if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}

function resetGenesisPagePosition() {
  if (window.location.hash) {
    history.replaceState(
      null,
      "",
      `${window.location.pathname}${window.location.search}`
    );
  }

  window.scrollTo({
    top: 0,
    left: 0,
    behavior: "instant"
  });
}

resetGenesisPagePosition();

window.addEventListener("pageshow", () => {
  resetGenesisPagePosition();
});

const genesis = {
  root: document.documentElement,
  network: document.querySelector("#genesisNetwork"),
  linksGroup: document.querySelector(".genesis-links"),
  nodesGroup: document.querySelector(".genesis-nodes"),
  pointer: {
    x: 0.5,
    y: 0.5,
    targetX: window.innerWidth / 2,
    targetY: window.innerHeight / 2,
    currentX: window.innerWidth / 2,
    currentY: window.innerHeight / 2
  },
  settings: {
    parallaxStrength: 18,
    animationSpeed: 1
  },
  scroll: {
    current: 0,
    target: 0
  },
  nodes: [
    { x: 280, y: 210, size: 5, delay: 0.1 },
    { x: 455, y: 315, size: 4, delay: 0.45 },
    { x: 650, y: 190, size: 6, delay: 0.8 },
    { x: 810, y: 390, size: 5, delay: 1.15 },
    { x: 1035, y: 255, size: 4, delay: 1.5 },
    { x: 1245, y: 365, size: 6, delay: 1.85 },
    { x: 1325, y: 590, size: 4, delay: 2.2 },
    { x: 1080, y: 675, size: 5, delay: 2.55 },
    { x: 845, y: 590, size: 4, delay: 2.9 },
    { x: 620, y: 700, size: 6, delay: 3.25 },
    { x: 395, y: 570, size: 4, delay: 3.6 },
    { x: 190, y: 690, size: 5, delay: 3.95 }
  ],
  connections: [
    [0, 1],
    [0, 2],
    [1, 2],
    [1, 3],
    [1, 10],
    [2, 3],
    [2, 4],
    [3, 4],
    [3, 8],
    [3, 9],
    [4, 5],
    [4, 8],
    [5, 6],
    [5, 7],
    [6, 7],
    [7, 8],
    [7, 9],
    [8, 9],
    [9, 10],
    [10, 11]
  ]
};

const SVG_NAMESPACE = "http://www.w3.org/2000/svg";

function createSvgElement(tagName, attributes = {}) {
  const element = document.createElementNS(SVG_NAMESPACE, tagName);

  Object.entries(attributes).forEach(([name, value]) => {
    element.setAttribute(name, value);
  });

  return element;
}

function buildGenesisNetwork() {
  if (!genesis.linksGroup || !genesis.nodesGroup) {
    return;
  }

  genesis.connections.forEach(([startIndex, endIndex], index) => {
    const start = genesis.nodes[startIndex];
    const end = genesis.nodes[endIndex];

    const line = createSvgElement("line", {
      class: "genesis-link",
      x1: start.x,
      y1: start.y,
      x2: end.x,
      y2: end.y
    });

    line.style.setProperty("--link-delay", `${index * 0.13}s`);
    genesis.linksGroup.appendChild(line);

    if (index % 3 === 0) {
      const signal = createSvgElement("circle", {
        class: "genesis-signal",
        r: 2.6
      });

      const motion = createSvgElement("animateMotion", {
        dur: `${5.5 + index * 0.12}s`,
        begin: `${1.6 + index * 0.18}s`,
        repeatCount: "indefinite",
        path: `M ${start.x} ${start.y} L ${end.x} ${end.y}`
      });

      signal.appendChild(motion);
      genesis.linksGroup.appendChild(signal);
    }
  });

  genesis.nodes.forEach((node, index) => {
    const group = createSvgElement("g", {
      class: "genesis-node"
    });

    group.style.setProperty("--node-delay", `${node.delay}s`);

    const pulse = createSvgElement("circle", {
      class: "genesis-node-pulse",
      cx: node.x,
      cy: node.y,
      r: node.size * 4
    });

    const core = createSvgElement("circle", {
      class: index === 0
        ? "genesis-node-core genesis-node-origin"
        : "genesis-node-core",
      cx: node.x,
      cy: node.y,
      r: node.size
    });

    group.append(pulse, core);
    genesis.nodesGroup.appendChild(group);
  });
}

function updatePointerPosition(event) {
  genesis.pointer.x = event.clientX / window.innerWidth;
  genesis.pointer.y = event.clientY / window.innerHeight;

  const offsetX =
    (genesis.pointer.x - 0.5) * genesis.settings.parallaxStrength;

  const offsetY =
    (genesis.pointer.y - 0.5) * genesis.settings.parallaxStrength;

  genesis.root.style.setProperty(
    "--genesis-pointer-x",
    `${offsetX.toFixed(2)}px`
  );

  genesis.root.style.setProperty(
    "--genesis-pointer-y",
    `${offsetY.toFixed(2)}px`
  );

  genesis.pointer.targetX = event.clientX;
  genesis.pointer.targetY = event.clientY;
}

function animateCursorGlow() {
  const easing = 0.085;

  genesis.pointer.currentX +=
    (genesis.pointer.targetX - genesis.pointer.currentX) * easing;

  genesis.pointer.currentY +=
    (genesis.pointer.targetY - genesis.pointer.currentY) * easing;

  genesis.root.style.setProperty(
    "--genesis-cursor-x",
    `${genesis.pointer.currentX.toFixed(2)}px`
  );

  genesis.root.style.setProperty(
    "--genesis-cursor-y",
    `${genesis.pointer.currentY.toFixed(2)}px`
  );

  requestAnimationFrame(animateCursorGlow);
}

function resetPointerPosition() {
  genesis.root.style.setProperty("--genesis-pointer-x", "0px");
  genesis.root.style.setProperty("--genesis-pointer-y", "0px");
}

function updateScrollTarget() {
  const hero = document.querySelector(".genesis-hero");

  if (!hero) {
    return;
  }

  const heroHeight = Math.max(hero.offsetHeight, 1);
  genesis.scroll.target = Math.min(window.scrollY / heroHeight, 1);
}

function animateScrollParallax() {
  const easing = 0.08;

  genesis.scroll.current +=
    (genesis.scroll.target - genesis.scroll.current) * easing;

  const progress = genesis.scroll.current;

  genesis.root.style.setProperty(
    "--genesis-scroll-progress",
    progress.toFixed(4)
  );

  requestAnimationFrame(animateScrollParallax);
}

function initializeGenesis() {
  genesis.root.style.setProperty(
    "--genesis-speed",
    genesis.settings.animationSpeed
  );

  buildGenesisNetwork();
  animateCursorGlow();
  updateScrollTarget();
  animateScrollParallax();

  window.addEventListener("pointermove", updatePointerPosition);
  window.addEventListener("scroll", updateScrollTarget, { passive: true });
  window.addEventListener("resize", updateScrollTarget);
  document.body.addEventListener("pointerleave", resetPointerPosition);

  document.documentElement.classList.add("genesis-ready");
}

initializeGenesis();
