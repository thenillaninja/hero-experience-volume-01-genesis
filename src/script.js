const genesis = {
  root: document.documentElement,
  network: document.querySelector("#genesisNetwork"),
  pointer: {
    x: 0.5,
    y: 0.5
  },
  settings: {
    parallaxStrength: 18,
    animationSpeed: 1
  }
};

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
}

function resetPointerPosition() {
  genesis.root.style.setProperty("--genesis-pointer-x", "0px");
  genesis.root.style.setProperty("--genesis-pointer-y", "0px");
}

function initializeGenesis() {
  genesis.root.style.setProperty(
    "--genesis-speed",
    genesis.settings.animationSpeed
  );

  window.addEventListener("pointermove", updatePointerPosition);
  document.body.addEventListener("pointerleave", resetPointerPosition);

  document.documentElement.classList.add("genesis-ready");
}

initializeGenesis();
