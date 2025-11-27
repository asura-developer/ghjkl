export class ImageCropCustomEvent extends CustomEvent<any> {
  constructor(type: string, detail?: any) {
    super(`oneimagecrop:${type}`, {
      detail,
      bubbles: true,
      cancelable: true
    });
  }
}

// Helper to dispatch custom DOM events
export class DOMEventDispatcher {
  static dispatch(element: HTMLElement, eventType: string, detail?: any): boolean {
    const event = new ImageCropCustomEvent(eventType, detail);
    return element.dispatchEvent(event);
  }
}
