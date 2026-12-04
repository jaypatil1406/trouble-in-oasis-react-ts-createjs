
/**
 * ============================================================
 * TROUBLE IN THE OASIS
 * CreateJS Animation Library
 *
 * Composition ID : OASIS001
 * Resolution     : 1920 x 1080
 * Frame Rate     : 24 FPS
 *
 * Hand-written CreateJS composition following the
 * dummy-animation.js pattern.
 *
 * React controller owns the Stage and Ticker.
 * ============================================================
 */

(function (createjs, an) {
    'use strict';

    // ========================================================
    // 01. LIBRARY INITIALIZATION
    // ========================================================

    const lib = {};
    const img = {};
    const ss = {};

    // ========================================================
    // 02. ANIMATION CONFIGURATION
    // ========================================================

    const GAME_WIDTH = 1920;
    const GAME_HEIGHT = 1080;
    const FPS = 24;

    const COMPOSITION_ID = 'OASIS001';
    const IMAGE_PATH = './assets/images/';

    const DRAG_WIDTH = 135;

    // ========================================================
    // 03. SCENERY AND ASSET MANIFEST
    // ========================================================

    const scenery = [
        'Cracked Desert Dunes with Lone Rock.png',
        'Matched_Smooth_Desert.png',
        'Group3.png',
        'sun.png',
        'Oasis.png',
    ];

    const assetFiles = [
        ...scenery,
        'Snow.png',
        'Clown_fish.png',
        'Ghaf_tree.png',
        'Penguin.png',
        'Elephant.png',
        'Fox_2.png',
        'Rock_01.png',
        'Sand.png',
        'Mud.png',
        'Ocean_wave.png',
        'Ice_surface.png',
        'Orynx.png',
        'Lizard.png',
        'Food.png',
        'Pine_tree.png',
    ];

    const manifest = assetFiles.map((file) => ({
        id: file,
        src: IMAGE_PATH + file,
    }));

    lib.scenery = scenery;

    lib.properties = {
        id: COMPOSITION_ID,
        width: GAME_WIDTH,
        height: GAME_HEIGHT,
        fps: FPS,
        color: '#ffffff',
        opacity: 1,
        manifest,
        preloads: [],
    };

    // ========================================================
    // 04. BITMAP SYMBOL
    // ========================================================

    lib.ImageSymbol = function (image) {
        createjs.Bitmap.call(this, image);
    };

    lib.ImageSymbol.prototype = Object.create(
        createjs.Bitmap.prototype
    );

    lib.ImageSymbol.prototype.constructor =
        lib.ImageSymbol;

    // ========================================================
    // 05. MOVIECLIP SYMBOL FACTORY
    // ========================================================

    function createMovieClipSymbol(
        name,
        file,
        frames = 1,
        delay = 0,
        rise = 0
    ) {
        lib[name] = function (
            image,
            delayFrames = delay,
            risePixels = rise
        ) {
            createjs.MovieClip.call(this, {
                mode: createjs.MovieClip.INDEPENDENT,
                loop: false,
                framerate: FPS,
            });

            const source = image || img[file];

            if (!source) {
                throw new Error(
                    'Image not found: ' + file
                );
            }

            this.imageSymbol =
                new lib.ImageSymbol(source);

            const bitmap = this.imageSymbol;

            // Animated MovieClip

            if (frames > 1) {
                bitmap.alpha = 0;
                bitmap.y = -risePixels;

                this.timeline.addTween(
                    createjs.Tween.get(bitmap)
                        .wait(delayFrames)
                        .to(
                            {
                                alpha: 1,
                                y: 0,
                            },
                            frames,
                            createjs.Ease.backOut
                        )
                        .wait(1)
                );

                this.gotoAndStop(0);
            }

            // Static MovieClip

            else {
                bitmap.alpha = 1;
                bitmap.visible = true;

                this.addChild(bitmap);

                this.stop();
            }
        };

        lib[name].prototype = Object.create(
            createjs.MovieClip.prototype
        );

        lib[name].prototype.constructor =
            lib[name];
    }

    // ========================================================
    // 06. INDIVIDUAL MOVIECLIP SYMBOLS
    // ========================================================

    createMovieClipSymbol(
        'Fox',
        'Fox_2.png'
    );

    createMovieClipSymbol(
        'Oryx',
        'Orynx.png'
    );

    createMovieClipSymbol(
        'GhafTree',
        'Ghaf_tree.png'
    );

    createMovieClipSymbol(
        'Oasis',
        'Oasis.png'
    );

    createMovieClipSymbol(
        'Rocks',
        'Rock_01.png',
        11,
        0,
        40
    );

    createMovieClipSymbol(
        'Desert',
        'Cracked Desert Dunes with Lone Rock.png'
    );

    // ========================================================
    // 07. MAIN OASIS SCENE MOVIECLIP
    // ========================================================

    lib.OasisScene = function () {
        createjs.MovieClip.call(this, {
            mode: createjs.MovieClip.INDEPENDENT,
            loop: false,
            framerate: FPS,
        });

        // Background layer

        this.base = new createjs.Container();

        // Placed objects layer

        this.objects = new createjs.Container();

        // Dragged objects layer

        this.floating = new createjs.Container();

        // Persistent scene layers.
        // Do not manage dynamic layers through the timeline.

        this.addChild(
            this.base,
            this.objects,
            this.floating
        );

        this.stop();
    };

    lib.OasisScene.prototype = Object.create(
        createjs.MovieClip.prototype
    );

    lib.OasisScene.prototype.constructor =
        lib.OasisScene;

    // ========================================================
    // 08. IMAGE REGISTRATION
    // ========================================================

    function registerImages(images) {
        for (const [file, image] of images) {
            img[file] = image;
        }
    }

    function getImage(context, file) {
        const image =
            context.images.get(file) || img[file];

        if (!image || !image.width) {
            throw new Error(
                'CreateJS image is missing or not loaded: ' +
                file
            );
        }

        return image;
    }

    // ========================================================
    // 09. BITMAP RENDERING HELPERS
    // ========================================================

    function createBitmap(
        context,
        file,
        x,
        y,
        width,
        layer
    ) {
        const image = getImage(context, file);

        const bitmap = new lib.ImageSymbol(image);

        const scale = width / image.width;

        bitmap.x = x;
        bitmap.y = y;

        bitmap.scaleX = scale;
        bitmap.scaleY = scale;

        bitmap.alpha = 1;
        bitmap.visible = true;

        layer.addChild(bitmap);

        context.all.add(bitmap);

        return bitmap;
    }

    function removeBitmap(context, bitmap) {
        if (!bitmap) {
            return;
        }

        createjs.Tween.removeTweens(bitmap);

        if (bitmap.parent) {
            bitmap.parent.removeChild(bitmap);
        }

        context.all.delete(bitmap);
    }

    // ========================================================
    // 10. BACKGROUND CREATION
    // ========================================================

    function createBackground(context) {
        const { base } = context;

        // Dry desert

        const dry = createBitmap(
            context,
            scenery[0],
            0,
            0,
            GAME_WIDTH,
            base
        );

        // Wet desert

        const wet = createBitmap(
            context,
            scenery[1],
            0,
            0,
            GAME_WIDTH,
            base
        );

        // Fit background height

        for (const background of [dry, wet]) {
            background.scaleY =
                GAME_HEIGHT / background.image.height;
        }

        // Dry vegetation

        const yellow = createBitmap(
            context,
            'Group3.png',
            130,
            150,
            600,
            base
        );

        // Green vegetation

        const green = createBitmap(
            context,
            'Group3.png',
            130,
            150,
            600,
            base
        );

        // Yellow colour filter

        yellow.filters = [
            new createjs.ColorFilter(
                1.14,
                0.96,
                0.47,
                1,
                10,
                2,
                0,
                0
            ),
        ];

        yellow.cache(
            0,
            0,
            yellow.image.width,
            yellow.image.height
        );

        // Sun

        const sun = createBitmap(
            context,
            'sun.png',
            490,
            65,
            125,
            base
        );

        // Oasis pond

        const pond = createBitmap(
            context,
            'Oasis.png',
            885,
            570,
            810,
            base
        );

        // Initial visibility

        dry.alpha = 1;
        yellow.alpha = 1;

        wet.alpha = 0;
        green.alpha = 0;
        pond.alpha = 0;

        sun.alpha = 0.55;

        return {
            dry,
            wet,
            yellow,
            green,
            sun,
            pond,
        };
    }

    // ========================================================
    // 11. OASIS TRANSITION ANIMATION
    // ========================================================

    function animateOasis(context) {
        const {
            wet,
            yellow,
            green,
            sun,
            pond,
        } = context.background;

        const transitions = [
            [wet, 1, 650],
            [yellow, 0, 550],
            [green, 1, 550],
            [sun, 1, 550],
            [pond, 1, 500],
        ];

        for (const [
            bitmap,
            alpha,
            duration,
        ] of transitions) {
            createjs.Tween.get(bitmap, {
                override: true,
            }).to(
                { alpha },
                duration
            );
        }
    }

    // ========================================================
    // 12. RESET OASIS BACKGROUND
    // ========================================================

    function resetOasis(context) {
        const {
            dry,
            wet,
            yellow,
            green,
            sun,
            pond,
        } = context.background;

        const backgrounds = [
            dry,
            wet,
            yellow,
            green,
            sun,
            pond,
        ];

        for (const bitmap of backgrounds) {
            createjs.Tween.removeTweens(bitmap);
        }

        dry.alpha = 1;
        yellow.alpha = 1;

        wet.alpha = 0;
        green.alpha = 0;
        pond.alpha = 0;

        sun.alpha = 0.55;
    }

    // ========================================================
    // 13. ROCK PLACEMENT CONFIGURATION
    // ========================================================

    const ROCK_POSITIONS = [
        {
            x: 1450,
            y: 700,
            width: 230,
        },
        {
            x: 650,
            y: 550,
            width: 170,
        },
        {
            x: 1100,
            y: 780,
            width: 140,
        },
    ];

    // ========================================================
    // 14. THREE ROCKS ANIMATION
    // ========================================================

    function animateRocks(context) {
        const rockImage = getImage(
            context,
            'Rock_01.png'
        );

        const rocks = [];

        ROCK_POSITIONS.forEach(
            (position, index) => {
                const scale =
                    position.width / rockImage.width;

                const delayFrames = index * 5;
                const risePixels = 40 / scale;

                // Create independent MovieClip

                const rock = new lib.Rocks(
                    rockImage,
                    delayFrames,
                    risePixels
                );

                // Set position

                rock.x = position.x;
                rock.y = position.y;

                // Set scale

                rock.scaleX = scale;
                rock.scaleY = scale;

                rock.alpha = 1;
                rock.visible = true;

                // Add to persistent objects layer

                context.objects.addChild(rock);

                // Track each rock separately

                context.all.add(rock);

                rocks.push(rock);

                // Play after adding to scene

                rock.gotoAndPlay(0);
            }
        );

        context.placed.set('rocks', rocks);
    }

    // ========================================================
    // 15. OBJECT MOVIECLIP MAPPING
    // ========================================================

    const MOVIECLIP_SYMBOLS = {
        fox: lib.Fox,
        oryx: lib.Oryx,
        tree: lib.GhafTree,
    };

    // ========================================================
    // 16. PLACE GAME OBJECTS
    // ========================================================

    function placeObject(context, item) {
        if (!item || !item.target) {
            return false;
        }

        const image = getImage(
            context,
            item.file
        );

        const [x, y, width] = item.target;

        const scale = width / image.width;

        const Symbol =
            MOVIECLIP_SYMBOLS[item.id];

        let placedObject;

        // Place MovieClip symbol

        if (Symbol) {
            const clip = new Symbol(image);

            clip.x = item.flip
                ? x + width
                : x;

            clip.y = y;

            clip.scaleX = item.flip
                ? -scale
                : scale;

            clip.scaleY = scale;

            clip.alpha = 1;
            clip.visible = true;

            context.objects.addChild(clip);

            context.all.add(clip);

            placedObject = clip;
        }

        // Place normal Bitmap

        else {
            const bitmap = createBitmap(
                context,
                item.file,
                item.flip ? x + width : x,
                y,
                width,
                context.objects
            );

            if (item.flip) {
                bitmap.scaleX = -scale;
            }

            placedObject = bitmap;
        }

        // Track placed object

        context.placed.set(
            item.id,
            [placedObject]
        );

        return true;
    }

    // ========================================================
    // 17. REMOVE PLACED OBJECT
    // ========================================================

    function removePlacedObject(context, id) {
        const placedObjects =
            context.placed.get(id) || [];

        for (const object of placedObjects) {
            if (
                object instanceof createjs.MovieClip
            ) {
                object.stop();
            }

            removeBitmap(context, object);
        }

        context.placed.delete(id);
        context.rendered.delete(id);

        if (id === 'oasis') {
            resetOasis(context);
        }
    }

    // ========================================================
    // 18. DRAG AND DROP - CREATE GHOST
    // ========================================================

    function createGhost(context, item, point) {
        const draggedBitmap = createBitmap(
            context,
            item.file,
            point.x,
            point.y,
            DRAG_WIDTH,
            context.floating
        );

        // Registration point at image centre

        draggedBitmap.regX =
            draggedBitmap.image.width / 2;

        draggedBitmap.regY =
            draggedBitmap.image.height / 2;

        draggedBitmap.alpha = 1;
        draggedBitmap.visible = true;

        // Keep dragged object above placed objects

        context.floating.setChildIndex(
            draggedBitmap,
            context.floating.numChildren - 1
        );

        context.stage.update();

        return draggedBitmap;
    }

    // ========================================================
    // 19. DRAG AND DROP - MOVE GHOST
    // ========================================================

    function moveGhost(context, bitmap, point) {
        if (!bitmap || context.disposed) {
            return;
        }

        bitmap.x = point.x;
        bitmap.y = point.y;

        context.stage.update();
    }

    // ========================================================
    // 20. DRAG AND DROP - FINISH ANIMATION
    // ========================================================

    function finishDrag(
        context,
        bitmap,
        item,
        start,
        valid,
        done
    ) {
        if (context.disposed) {
            return;
        }

        if (!bitmap) {
            if (typeof done === 'function') {
                done();
            }

            return;
        }

        let completed = false;

        // Complete the drag exactly once

        function completeDrop() {
            if (completed || context.disposed) {
                return;
            }

            completed = true;

            try {
                // React updates the placement state

                if (typeof done === 'function') {
                    done();
                }
            } finally {
                removeBitmap(context, bitmap);

                context.stage.update();
            }
        }

        // Oasis uses its background transition

        if (valid && item.id === 'oasis') {
            completeDrop();

            return;
        }

        const target = item.target;

        const scale = target
            ? target[2] / bitmap.image.width
            : 1;

        let properties;

        // Valid drop animation

        if (valid && target) {
            properties = {
                x:
                    target[0] +
                    target[2] / 2,

                y:
                    target[1] +
                    (bitmap.image.height * scale) / 2,

                scaleX: item.flip
                    ? -scale
                    : scale,

                scaleY: scale,

                alpha: 1,
            };
        }

        // Invalid drop animation

        else {
            properties = {
                ...start,
                alpha: 0,
            };
        }

        const duration = valid ? 160 : 140;

        createjs.Tween.get(bitmap, {
            override: true,
        })
            .to(
                properties,
                duration,
                createjs.Ease.quadOut
            )
            .call(completeDrop);
    }

    // ========================================================
    // 21. SCENE SYNCHRONIZATION
    // ========================================================

    function syncScene(context, ids) {
        if (context.disposed) {
            return;
        }

        const nextIds = new Set(ids);

        // Remove objects that are no longer placed

        for (const id of context.rendered) {
            if (!nextIds.has(id)) {
                removePlacedObject(context, id);
            }
        }

        // Add newly placed objects

        for (const id of nextIds) {
            if (context.rendered.has(id)) {
                continue;
            }

            try {
                // Oasis background animation

                if (id === 'oasis') {
                    animateOasis(context);

                    context.rendered.add(id);

                    continue;
                }

                // Three rocks animation

                if (id === 'rocks') {
                    animateRocks(context);

                    context.rendered.add(id);

                    continue;
                }

                // Find the selected game object

                const item = context.items.find(
                    (item) => item.id === id
                );

                if (!item || !item.target) {
                    continue;
                }

                // Render and register the object

                const placed = placeObject(
                    context,
                    item
                );

                if (placed) {
                    context.rendered.add(id);
                }
            } catch (error) {
                console.error(
                    'Unable to render object:',
                    id,
                    error
                );
            }
        }

        context.stage.update();
    }

    // ========================================================
    // 22. SCENE API
    // ========================================================

    function createSceneAPI(context) {
        return {
            ghost(item, point) {
                return createGhost(
                    context,
                    item,
                    point
                );
            },

            move(bitmap, point) {
                moveGhost(
                    context,
                    bitmap,
                    point
                );
            },

            remove(bitmap) {
                removeBitmap(
                    context,
                    bitmap
                );

                context.stage.update();
            },

            finish(
                bitmap,
                item,
                start,
                valid,
                done
            ) {
                finishDrag(
                    context,
                    bitmap,
                    item,
                    start,
                    valid,
                    done
                );
            },

            sync(ids) {
                syncScene(
                    context,
                    ids
                );
            },
        };
    }

    // ========================================================
    // 23. SCENE CLEANUP
    // ========================================================

    function disposeScene(context) {
        if (context.disposed) {
            return;
        }

        context.disposed = true;

        // Remove active tweens and stop MovieClips

        for (const object of context.all) {
            createjs.Tween.removeTweens(object);

            if (
                object instanceof createjs.MovieClip
            ) {
                object.stop();
            }

            if (object.cacheCanvas) {
                object.uncache();
            }
        }

        // Remove all scene children

        context.base.removeAllChildren();
        context.objects.removeAllChildren();
        context.floating.removeAllChildren();

        // Clear tracking collections

        context.all.clear();
        context.rendered.clear();
        context.placed.clear();

        // Remove root MovieClip

        context.stage.removeChild(
            context.root
        );

        context.stage.update();
    }

    // ========================================================
    // 24. MAIN SCENE BUILDER
    // ========================================================

    lib.buildScene = function (
        stage,
        images,
        items
    ) {
        // Register loaded images

        registerImages(images);

        // Create main MovieClip

        const root = new lib.OasisScene();

        const {
            base,
            objects,
            floating,
        } = root;

        // Create scene context

        const context = {
            stage,
            images,
            items,

            root,
            base,
            objects,
            floating,

            all: new Set(),
            rendered: new Set(),
            placed: new Map(),

            background: null,
            disposed: false,
        };

        // Initialize background

        context.background =
            createBackground(context);

        // Add main scene to Stage

        stage.addChild(root);

        // Initialize public scene API

        const scene = createSceneAPI(context);

        // Render initial scene

        stage.update();

        return {
            scene,

            dispose() {
                disposeScene(context);
            },
        };
    };

    // ========================================================
    // 25. ADOBEAN COMPOSITION REGISTRATION
    // ========================================================

    an.compositions = an.compositions || {};

    an.compositions[COMPOSITION_ID] = {
        getLibrary: function () {
            return lib;
        },

        getImages: function () {
            return img;
        },

        getSpriteSheet: function () {
            return ss;
        },
    };

    // ========================================================
    // 26. GET COMPOSITION
    // ========================================================

    an.getComposition =
        an.getComposition ||
        function (id) {
            return an.compositions[id];
        };

})(
    window.createjs,
    window.AdobeAn = window.AdobeAn || {}
);
