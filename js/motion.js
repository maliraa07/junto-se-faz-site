// Animações da loja: abertura, cabeçalho e revelação ao rolar.
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function markReady() {
  document.body.classList.add("is-ready");
  if (!reduceMotion) {
    document.documentElement.classList.add("motion-on");
  }
}

// Mostra a abertura NEXO só na primeira visita da sessão.
function runBoot() {
  const boot = document.querySelector("#boot");
  if (!boot) return;
  if (document.documentElement.classList.contains("booted") || reduceMotion) {
    boot.remove();
    return;
  }
  boot.addEventListener("animationend", (event) => {
    if (event.animationName !== "boot-out") return;
    boot.remove();
    try {
      sessionStorage.setItem("nexo-boot", "1");
    } catch (error) {}
  });
  window.setTimeout(() => boot.remove(), 2200);
}

// Destaca a borda do cabeçalho depois que a página rola.
function watchHeader() {
  const header = document.querySelector(".site-header");
  if (!header) return;

  const update = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  };

  update();
  window.addEventListener("scroll", update, { passive: true });
}

// Revela cards e blocos quando entram na tela.
function revealOnScroll() {
  const items = [...document.querySelectorAll(".reveal:not(.is-visible)")];
  if (!items.length) return;

  const show = (item) => item.classList.add("is-visible");

  if (reduceMotion || !("IntersectionObserver" in window)) {
    items.forEach(show);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          show(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
  );

  items.forEach((item) => {
    const rect = item.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      show(item);
      return;
    }
    observer.observe(item);
  });

  // Garante que nada fique invisível se o observer falhar.
  window.setTimeout(() => {
    document.querySelectorAll(".reveal:not(.is-visible)").forEach(show);
  }, 1200);
}

markReady();
runBoot();
watchHeader();
revealOnScroll();

// A vitrine dispara esse evento depois de redesenhar os cards.
document.addEventListener("nexo:reveal", revealOnScroll);
