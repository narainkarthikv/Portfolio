export function initProjects() {

const projectsRoot = document.querySelector<HTMLElement>(".projects-coverflow");
  if (projectsRoot) {
    const maxMobileStack = 3;
    const maxDesktopStack = 4;

    const updateStackVisibility = (card: HTMLElement) => {
      const stackList = card.querySelector<HTMLElement>("[data-stack-list]");
      if (!stackList) return;

      const stackItems = Array.from(stackList.querySelectorAll<HTMLElement>("[data-stack-item]"));
      const toggleChip = stackList.querySelector<HTMLElement>("[data-stack-toggle]");
      const toggleButton = stackList.querySelector<HTMLButtonElement>("[data-stack-toggle-button]");
      const toggleLabel = stackList.querySelector<HTMLElement>("[data-stack-toggle-label]");
      const isDesktop = window.matchMedia("(min-width: 640px)").matches;
      const limit = isDesktop ? maxDesktopStack : maxMobileStack;
      const overflowCount = Math.max(0, stackItems.length - limit);
      const isExpanded = stackList.dataset.expanded === "true";

      stackItems.forEach((item, index) => {
        item.style.display = !isExpanded && index >= limit ? "none" : "flex";
      });

      if (!toggleChip || !toggleButton || !toggleLabel) return;
      if (overflowCount <= 0) {
        toggleChip.style.display = "none";
        return;
      }

      toggleChip.style.display = "flex";
      toggleLabel.textContent = isExpanded ? "Show less" : `+ ${overflowCount} more`;
      toggleButton.setAttribute("aria-expanded", String(isExpanded));
    };

    // make the region focusable for keyboard users and assist hover-based activation
    projectsRoot.tabIndex = 0;

    // keyboard handler used while pointer is inside the projects region or it's focused
    const keyHandler = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setActiveIndex(activeIndex - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        setActiveIndex(activeIndex + 1);
      }
    };

    const enableKeyboard = () => document.addEventListener("keydown", keyHandler);
    const disableKeyboard = () => document.removeEventListener("keydown", keyHandler);

    // Attach pointer/focus listeners to enable keyboard navigation only while relevant
    projectsRoot.addEventListener("pointerenter", enableKeyboard);
    projectsRoot.addEventListener("pointerleave", disableKeyboard);
    projectsRoot.addEventListener("focus", enableKeyboard);
    projectsRoot.addEventListener("blur", disableKeyboard);

    const cards = Array.from(
      projectsRoot.querySelectorAll<HTMLElement>(".project-card")
    );
    const track = projectsRoot.querySelector<HTMLElement>(".projects-track");
    let activeIndex = Math.floor(cards.length / 2);

    const applyCoverflow = () => {
      const isDesktop = window.matchMedia("(min-width: 768px)").matches;
      const trackWidth = track?.clientWidth ?? window.innerWidth;
      // Batch all geometry reads before mutating card styles to avoid forced reflows.
      const cardHeights = cards.map((card) => card.offsetHeight);
      const total = cards.length;
      const half = Math.floor(total / 2);
      cards.forEach((card, index) => {
        let offset = index - activeIndex;
        if (total > 0) {
          offset = ((offset + total + half) % total) - half;
        }
        const absOffset = Math.abs(offset);
        const translateX = offset * (isDesktop ? 220 : Math.min(250, trackWidth * 0.67));
        const scale = 1 - Math.min(absOffset * (isDesktop ? 0.12 : 0.08), isDesktop ? 0.36 : 0.24);
        const rotateY = offset * (isDesktop ? -12 : -8);
        const maxVisible = isDesktop ? Math.max(2, Math.min(3, half)) : 1;
        const opacity = absOffset > maxVisible ? 0 : 1 - absOffset * 0.15;

        card.style.transform = `translate(-50%, -50%) translateX(${translateX}px) scale(${scale}) rotateY(${rotateY}deg)`;
        card.style.zIndex = String(10 - absOffset);
        card.style.opacity = String(opacity);
        card.style.filter = absOffset === 0 ? "none" : "saturate(0.85)";
        card.style.pointerEvents = absOffset === 0 ? "auto" : "none";
        card.classList.toggle("is-active", absOffset === 0);
      });

      if (track) {
        if (isDesktop) {
          const tallestCard = cardHeights.reduce((height, cardHeight) => Math.max(height, cardHeight), 0);
          track.style.height = `${Math.max(430, tallestCard + 32)}px`;
        } else {
          const activeCardHeight = cardHeights[activeIndex];
          track.style.height = activeCardHeight ? `${Math.max(280, activeCardHeight + 32)}px` : "";
        }
      }
    };

    let swipeStart: { x: number; y: number; pointerId: number } | null = null;
    track?.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse") return;
      swipeStart = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
      if (event.isTrusted) track.setPointerCapture(event.pointerId);
    });
    track?.addEventListener("pointerup", (event) => {
      if (!swipeStart || swipeStart.pointerId !== event.pointerId) return;
      const deltaX = event.clientX - swipeStart.x;
      const deltaY = event.clientY - swipeStart.y;
      swipeStart = null;
      if (Math.abs(deltaX) < 45 || Math.abs(deltaX) < Math.abs(deltaY) * 1.2) return;
      setActiveIndex(activeIndex + (deltaX < 0 ? 1 : -1));
    });
    track?.addEventListener("pointercancel", () => { swipeStart = null; });

    const clampIndex = (index: number) => {
      if (cards.length === 0) return 0;
      if (index < 0) return cards.length - 1;
      if (index >= cards.length) return 0;
      return index;
    };

    const setActiveIndex = (index: number) => {
      activeIndex = clampIndex(index);
      applyCoverflow();
    };

    cards.forEach((card, index) => {
      card.addEventListener("click", () => {
        const isDesktop = window.matchMedia("(min-width: 768px)").matches;
        if (isDesktop) {
          setActiveIndex(index);
        }
      });
    });

    const getActiveTabConfig = (container: HTMLElement) => {
      const datasetValue = container.dataset.caseTabs;
      if (!datasetValue) return [] as string[][];
      try {
        const parsed = JSON.parse(datasetValue) as string[][];
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    };

    const updateCaseStudyView = (card: HTMLElement, requestedTab?: number) => {
      const container = card.querySelector<HTMLElement>(".project-case-container");
      if (!container) return;
      const sections = Array.from(card.querySelectorAll<HTMLElement>("[data-case-section]"));
      const tabConfig = getActiveTabConfig(container);
      if (tabConfig.length === 0 || sections.length === 0) return;

      const currentActiveTab = Number(container.dataset.activeTab ?? "0");
      const normalizedTab = Number.isNaN(requestedTab ?? Number.NaN)
        ? currentActiveTab
        : Math.min(Math.max(requestedTab ?? 0, 0), tabConfig.length - 1);
      container.dataset.activeTab = String(normalizedTab);

      const activeSections = new Set(tabConfig[normalizedTab] ?? []);
      sections.forEach((section) => {
        const sectionKey = section.dataset.caseSection;
        const isVisible = sectionKey ? activeSections.has(sectionKey) : false;
        section.classList.toggle("is-active", isVisible);
      });

      const dots = card.querySelectorAll<HTMLButtonElement>(".project-case-dot-header");
      dots.forEach((dot) => {
        const dotIndex = Number(dot.dataset.tabIndex ?? "0");
        const isActiveDot = dotIndex === normalizedTab;
        dot.classList.toggle("is-active", isActiveDot);
        dot.setAttribute("aria-selected", String(isActiveDot));
      });
    };

    const mountCaseStudy = (card: HTMLElement) => {
      // Keep the mounted back face for later toggles. The template is removed
      // after its first clone, so treating an existing face as mounted makes
      // the flip control reusable without cloning duplicate content.
      if (card.querySelector<HTMLElement>(".project-card-back")) {
        updateCaseStudyView(card, 0);
        return true;
      }

      const template = card.querySelector<HTMLTemplateElement>("template[data-case-study-template]");
      const shell = card.querySelector<HTMLElement>(".project-card-shell");
      const backFace = template?.content.firstElementChild?.cloneNode(true);
      if (!template || !shell || !(backFace instanceof HTMLElement)) return false;
      shell.append(backFace);
      template.remove();
      updateCaseStudyView(card, 0);
      return true;
    };

    projectsRoot.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const navigationButton = target.closest<HTMLButtonElement>("[data-projects-prev], [data-projects-next]");
      if (navigationButton) {
        event.preventDefault();
        event.stopPropagation();
        const direction = navigationButton.hasAttribute("data-projects-next") ? 1 : -1;
        setActiveIndex(activeIndex + direction);
        return;
      }

      const button = target.closest<HTMLButtonElement>("[data-project-spin]");
      if (!button) return;
      event.stopPropagation();
      const card = button.closest<HTMLElement>(".project-card");
      if (!card) return;

      if (card.classList.contains("is-flipped")) {
        card.classList.remove("is-flipped");
        updateCaseStudyView(card, 0);
      } else if (mountCaseStudy(card)) {
        card.classList.add("is-flipped");
      }
      requestAnimationFrame(applyCoverflow);
    });

    projectsRoot.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const card = target.closest<HTMLElement>(".project-card");
      if (!card) return;

      const tabDot = target.closest<HTMLButtonElement>(".project-case-dot-header");
      if (tabDot) {
        event.stopPropagation();
        updateCaseStudyView(card, Number(tabDot.dataset.tabIndex ?? "0"));
        requestAnimationFrame(applyCoverflow);
        return;
      }

      const tabArrow = target.closest<HTMLButtonElement>("[data-case-tab-prev], [data-case-tab-next]");
      if (!tabArrow) return;
      event.stopPropagation();
      const container = card.querySelector<HTMLElement>(".project-case-container");
      if (!container) return;
      const tabCount = getActiveTabConfig(container).length;
      if (tabCount === 0) return;
      const currentTab = Number(container.dataset.activeTab ?? "0");
      const direction = tabArrow.hasAttribute("data-case-tab-next") ? 1 : -1;
      updateCaseStudyView(card, (currentTab + direction + tabCount) % tabCount);
      requestAnimationFrame(applyCoverflow);
    });

    projectsRoot.querySelectorAll<HTMLElement>(".project-card").forEach((card) => {
      updateStackVisibility(card);

      const toggleButton = card.querySelector<HTMLButtonElement>("[data-stack-toggle-button]");
      const stackList = card.querySelector<HTMLElement>("[data-stack-list]");
      toggleButton?.addEventListener("click", (event) => {
        event.stopPropagation();
        if (!stackList) return;
        stackList.dataset.expanded = stackList.dataset.expanded === "true" ? "false" : "true";
        updateStackVisibility(card);
        requestAnimationFrame(applyCoverflow);
      });
    });

    projectsRoot.querySelectorAll<HTMLButtonElement>(".project-case-dot-header").forEach((dot) => {
      dot.addEventListener("click", (event) => {
        event.stopPropagation();
        const card = (event.target as HTMLElement).closest<HTMLElement>(".project-card");
        if (!card) return;
        updateCaseStudyView(card, Number(dot.dataset.tabIndex ?? "0"));
        requestAnimationFrame(applyCoverflow);
      });
    });

    window.addEventListener("resize", () => {
      projectsRoot.querySelectorAll<HTMLElement>(".project-card").forEach((card) => {
        updateStackVisibility(card);
      });
      applyCoverflow();
    });
    applyCoverflow();
    // ensure keyboard is disabled initially
    disableKeyboard();
  }

}
