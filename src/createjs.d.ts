interface CJBitmap {
    image: HTMLImageElement;

    x: number;
    y: number;

    scaleX: number;
    scaleY: number;

    regX: number;
    regY: number;

    alpha: number;
    filters: unknown[];

    cache(
      x: number,
      y: number,
      w: number,
      h: number
    ): void;
}

interface CJContainer {
    addChild<T>(child: T): T;

    removeChild(child: unknown): boolean;

    removeAllChildren(): void;
}

interface CJStage extends CJContainer {
    update(): void;

    enableDOMEvents(enable: boolean): void;
}

interface CJTween {
    to(
      props: Partial<CJBitmap>,
      duration: number,
      ease?: unknown
    ): CJTween;

    call(fn: () => void): CJTween;
}

interface CreateJS {
    Stage: new (canvas: HTMLCanvasElement) => CJStage;

    Container: new () => CJContainer;

    Bitmap: new (image: HTMLImageElement) => CJBitmap;

    ColorFilter: new (...values: number[]) => unknown;

    Tween: {
      get(
        target: CJBitmap,
        options?: {
          override: boolean;
        }
      ): CJTween;

      removeTweens(target: CJBitmap): void;
    };

    Ease: {
      quadOut: unknown;
      backOut: unknown;
    };

    Ticker: {
      framerate: number;

      addEventListener(
        type: string,
        fn: () => void
      ): void;

      removeEventListener(
        type: string,
        fn: () => void
      ): void;
    };
}

interface Window {
    createjs?: CreateJS;
}

interface Window {
    AdobeAn?: { getComposition(id: string): { getLibrary(): unknown } | undefined };
}
