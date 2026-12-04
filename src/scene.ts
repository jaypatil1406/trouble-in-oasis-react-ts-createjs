import {
    useEffect,
    useRef,
    useState,
} from 'react';

import {
    asset,
    items,
    type Item,
} from './model';


export interface Point {
    x: number;
    y: number;
}

export interface Scene {
    ghost(item: Item, point: Point): CJBitmap;

    move(bitmap: CJBitmap, point: Point): void;

    finish(
        bitmap: CJBitmap,
        item: Item,
        start: Point,
        valid: boolean,
        done: () => void
    ): void;

    remove(bitmap: CJBitmap): void;

    sync(ids: string[]): void;
}

interface OasisLibrary {
    properties: { fps: number; manifest: { id: string; src: string }[] };
    scenery: string[];
    buildScene(stage: CJStage, images: Map<string, HTMLImageElement>, items: Item[]): {
        scene: Scene;
        dispose(): void;
    };
}

function getLibrary(): OasisLibrary | undefined {
    return window.AdobeAn?.getComposition('OASIS001')?.getLibrary() as OasisLibrary | undefined;
}

function build(createjs: CreateJS, canvas: HTMLCanvasElement, images: Map<string, HTMLImageElement>) {
    const library = getLibrary();
    if (!library) throw new Error('Oasis animation composition missing');
    const stage = new createjs.Stage(canvas);
    const built = library.buildScene(stage, images, items);
    const tick = () => stage.update();
    createjs.Ticker.framerate = library.properties.fps;
    createjs.Ticker.addEventListener('tick', tick);
    stage.update();
    return { scene: built.scene, dispose() {
        createjs.Ticker.removeEventListener('tick', tick);
        built.dispose();
        stage.enableDOMEvents(false);
        stage.removeAllChildren();
        stage.update();
    } };
}

export function useScene(
    round: number,
    placed: string[]
) {
    const canvas = useRef<HTMLCanvasElement>(null);

    const scene = useRef<Scene | null>(null);

    const [status, setStatus] = useState<
        'loading' | 'ready' | 'error'
    >('loading');

    const [images, setImages] = useState<
        Map<string, HTMLImageElement> | null
    >(null);

    useEffect(() => {
        let live = true;

        const library = getLibrary();
        if (!window.createjs || !library) {
            setStatus('error');

            return;
        }

        const files = [
            ...new Set([
                ...library.properties.manifest.map(entry => entry.id),
                ...items.map((item) => item.file),
            ]),
        ];

        Promise.all(
            files.map(
                (file) =>
                    new Promise<
                        readonly [string, HTMLImageElement]
                    >((resolve, reject) => {

                        const image = new Image();

                        image.onload = () => {
                            resolve([file, image]);
                        };

                        image.onerror = reject;

                        image.src = asset(file);
                    })
            )
        )
            .then((entries) => {
                if (live) {
                    setImages(new Map(entries));
                }
            })
            .catch(() => {
                if (live) {
                    setStatus('error');
                }
            });

        return () => {
            live = false;
        };
    }, []);

    useEffect(() => {
        if (
            !images ||
            !canvas.current ||
            !window.createjs
        ) {
            return;
        }

        const built = build(
            window.createjs,
            canvas.current,
            images
        );

        scene.current = built.scene;

        setStatus('ready');

        return () => {
            scene.current = null;

            built.dispose();
        };
    }, [images, round]);

    useEffect(() => {
        scene.current?.sync(placed);
    }, [placed, images, round]);

    return {
        canvas,
        scene,
        status,
    };
}