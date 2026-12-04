(function (createjs, an) {
    'use strict';

    const lib = {};
    const img = {};
    const ss = {};

    const GAME_WIDTH = 1920;
    const GAME_HEIGHT = 1080;
    const FPS = 24;

    const COMPOSITION_ID = 'OASIS001';
    const IMAGE_PATH = './assets/images/';

    const DRAG_WIDTH = 135;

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

    lib.ImageSymbol = function (image) {
        createjs.Bitmap.call(this, image);
    };

    lib.ImageSymbol.prototype = Object.create(
        createjs.Bitmap.prototype
    );

    lib.ImageSymbol.prototype.constructor =
        lib.ImageSymbol;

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
            } else {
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

    lib.OasisScene = function () {
        createjs.MovieClip.call(this, {
            mode: createjs.MovieClip.INDEPENDENT,
            loop: false,
            framerate: FPS,
        });

        this.base = new createjs.Container();

        this.objects = new createjs.Container();

        this.floating = new createjs.Container();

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

    function createBackground(context) {
        const { base } = context;

        const dry = createBitmap(
            context,
            scenery[0],
            0,
            0,
            GAME_WIDTH,
            base
        );

        const wet = createBitmap(
            context,
            scenery[1],
            0,
            0,
            GAME_WIDTH,
            base
        );

        for (const background of [dry, wet]) {
            background.scaleY =
                GAME_HEIGHT / background.image.height;
        }

        const yellow = createBitmap(
            context,
            'Group3.png',
            130,
            150,
            600,
            base
        );

        const green = createBitmap(
            context,
            'Group3.png',
            130,
            150,
            600,
            base
        );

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

        const sun = createBitmap(
            context,
            'sun.png',
            490,
            65,
            125,
            base
        );

        const pond = createBitmap(
            context,
            'Oasis.png',
            885,
            570,
            810,
            base
        );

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

                const rock = new lib.Rocks(
                    rockImage,
                    delayFrames,
                    risePixels
                );

                rock.x = position.x;
                rock.y = position.y;

                rock.scaleX = scale;
                rock.scaleY = scale;

                rock.alpha = 1;
                rock.visible = true;

                context.objects.addChild(rock);

                context.all.add(rock);

                rocks.push(rock);

                rock.gotoAndPlay(0);
            }
        );

        context.placed.set('rocks', rocks);
    }

    const MOVIECLIP_SYMBOLS = {
        fox: lib.Fox,
        oryx: lib.Oryx,
        tree: lib.GhafTree,
    };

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
        } else {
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

        context.placed.set(
            item.id,
            [placedObject]
        );

        return true;
    }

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

    function createGhost(context, item, point) {
        const draggedBitmap = createBitmap(
            context,
            item.file,
            point.x,
            point.y,
            DRAG_WIDTH,
            context.floating
        );

        draggedBitmap.regX =
            draggedBitmap.image.width / 2;

        draggedBitmap.regY =
            draggedBitmap.image.height / 2;

        draggedBitmap.alpha = 1;
        draggedBitmap.visible = true;

        context.floating.setChildIndex(
            draggedBitmap,
            context.floating.numChildren - 1
        );

        context.stage.update();

        return draggedBitmap;
    }

    function moveGhost(context, bitmap, point) {
        if (!bitmap || context.disposed) {
            return;
        }

        bitmap.x = point.x;
        bitmap.y = point.y;

        context.stage.update();
    }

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

        function completeDrop() {
            if (completed || context.disposed) {
                return;
            }

            completed = true;

            try {
                if (typeof done === 'function') {
                    done();
                }
            } finally {
                removeBitmap(context, bitmap);

                context.stage.update();
            }
        }

        if (valid && item.id === 'oasis') {
            completeDrop();

            return;
        }

        const target = item.target;

        const scale = target
            ? target[2] / bitmap.image.width
            : 1;

        let properties;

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
        } else {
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

    function syncScene(context, ids) {
        if (context.disposed) {
            return;
        }

        const nextIds = new Set(ids);

        for (const id of context.rendered) {
            if (!nextIds.has(id)) {
                removePlacedObject(context, id);
            }
        }

        for (const id of nextIds) {
            if (context.rendered.has(id)) {
                continue;
            }

            try {
                if (id === 'oasis') {
                    animateOasis(context);

                    context.rendered.add(id);

                    continue;
                }

                if (id === 'rocks') {
                    animateRocks(context);

                    context.rendered.add(id);

                    continue;
                }

                const item = context.items.find(
                    (item) => item.id === id
                );

                if (!item || !item.target) {
                    continue;
                }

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

    function disposeScene(context) {
        if (context.disposed) {
            return;
        }

        context.disposed = true;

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

        context.base.removeAllChildren();
        context.objects.removeAllChildren();
        context.floating.removeAllChildren();

        context.all.clear();
        context.rendered.clear();
        context.placed.clear();

        context.stage.removeChild(
            context.root
        );

        context.stage.update();
    }

    lib.buildScene = function (
        stage,
        images,
        items
    ) {
        registerImages(images);

        const root = new lib.OasisScene();

        const {
            base,
            objects,
            floating,
        } = root;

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

        context.background =
            createBackground(context);

        stage.addChild(root);

        const scene = createSceneAPI(context);

        stage.update();

        return {
            scene,

            dispose() {
                disposeScene(context);
            },
        };
    };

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

    an.getComposition =
        an.getComposition ||
        function (id) {
            return an.compositions[id];
        };

})(
    window.createjs,
    window.AdobeAn = window.AdobeAn || {}
);
