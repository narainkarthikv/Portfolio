import { addCursor, setStyles } from './chunks';
import contextMode from './modes/contextMode';

const contextCursor = (props: CProps = {}) => {
  // Default props
  props = {
    radius: props.radius || 20,
    transitionSpeed: props.transitionSpeed || 0.2,
    parallaxIndex: props.parallaxIndex || 10,
    hoverPadding: props.hoverPadding || 8,
  };

  // Set base
  setStyles();
  const cCursor = addCursor(props) as HTMLElement;

  // Attach interactions after the document is parsed. Waiting for `load` can
  // leave the custom cursor off-screen after the native cursor is hidden.
  const initializeCursorMode = () => contextMode(cCursor, props);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeCursorMode, { once: true });
  } else {
    initializeCursorMode();
  }
};

export default contextCursor;
