/* Trình xem PDF: chỉ tải tệp khi người dùng mở mục, dùng trình xem PDF có sẵn của trình duyệt. */
document.querySelectorAll(".pdf-viewer").forEach((box) => {
  const frame = box.querySelector("iframe");
  box.addEventListener("toggle", () => {
    if (box.open && !frame.getAttribute("src")) {
      frame.setAttribute("src", box.dataset.pdf + "#view=FitH&toolbar=1");
    }
  });
});

/* GSAP: hiệu ứng vào trang, hiện dần khi cuộn, hoa trôi nhẹ.
   Nội dung luôn hiển thị nếu GSAP không tải được hoặc người dùng chọn giảm chuyển động. */
(function () {
  if (typeof gsap === "undefined") return;
  gsap.registerPlugin(ScrollTrigger);

  const mm = gsap.matchMedia();

  mm.add(
    {
      motion: "(prefers-reduced-motion: no-preference)",
      desktop: "(min-width: 52rem)"
    },
    (ctx) => {
      const { motion, desktop } = ctx.conditions;
      if (!motion) return;

      // 1. Vào trang
      const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
      intro
        .from(".site-header", { yPercent: -100, autoAlpha: 0, duration: 0.6 })
        .from("[data-intro]", { y: 28, autoAlpha: 0, duration: 0.8, stagger: 0.12 }, "-=0.3")
        .from("[data-intro-art]", { scale: 0.85, rotation: -4, autoAlpha: 0, duration: 1, ease: "back.out(1.5)" }, "<");

      // 2. Hiện dần theo nhóm khi cuộn tới
      gsap.set("[data-reveal]", { autoAlpha: 0, y: 36 });
      ScrollTrigger.batch("[data-reveal]", {
        start: "top 88%",
        once: true,
        onEnter: (els) =>
          gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.8, ease: "power2.out", stagger: 0.12, overwrite: true })
      });

      // 3. Hoa trôi nhẹ theo cuộn trang (chỉ transform)
      if (desktop) {
        gsap.utils.toArray(".flower").forEach((el, i) => {
          gsap.to(el, {
            yPercent: i % 2 ? -12 : 14,
            rotation: i % 2 ? -6 : 6,
            ease: "none",
            scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: 1 }
          });
        });
      }
    }
  );

  // Đánh dấu mục đang xem trong thanh chip (trang bài tập)
  const chips = document.querySelectorAll(".chip[href^='#']");
  chips.forEach((chip) => {
    const target = document.querySelector(chip.getAttribute("href"));
    if (!target) return;
    ScrollTrigger.create({
      trigger: target,
      start: "top 40%",
      end: "bottom 40%",
      onToggle: (self) => {
        if (self.isActive) {
          chips.forEach((c) => c.removeAttribute("aria-current"));
          chip.setAttribute("aria-current", "true");
        }
      }
    });
  });
})();
