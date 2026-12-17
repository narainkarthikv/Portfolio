const styles = `
:root {
  --ghost-shadow: 0 7px 15px rgba(0, 0, 0, 0.14); }

body {
  margin: 0;
  padding: 0; }

.c-cursor {
  position: fixed;
  z-index: 9999;
  pointer-events: none;
  border-radius: 200px;
  background-color: rgba(var(--color), 0.14);
  background-image: none;
  border: 1px solid rgba(var(--color), 0.22);
  box-shadow: 0 0 3px rgba(var(--color), 0.06);
  transition: background-color 0.2s ease-in-out, border-color 0.2s ease-in-out,
    box-shadow 0.2s ease-in-out;
}

.c-cursor_active {
  background-color: transparent !important;
  background-image: none !important;
  border-color: rgba(var(--color), 0.3);
  box-shadow: none !important;
}

.c-cursor-lift_active {
  background-color: transparent !important;
  background-image: none !important;
  box-shadow: none !important;
}

html.dark .c-cursor {
  background-color: rgba(255, 255, 255, 0.12);
  border-color: rgba(var(--color), 0.28);
  box-shadow: 0 0 3px rgba(var(--color), 0.06);
}

html.dark .c-cursor_active {
  background-color: transparent !important;
  background-image: none !important;
  border-color: rgba(var(--color), 0.34);
}

html.dark .c-cursor-lift_active {
  background-color: transparent !important;
  background-image: none !important;
}
`;

const setStyles = () => {
  var styleSheet = document.createElement('style');
  styleSheet.type = 'text/css';
  styleSheet.innerText = styles;
  document.head.appendChild(styleSheet);
};

export default setStyles;
