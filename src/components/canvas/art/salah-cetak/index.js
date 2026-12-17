import tree from './kamboja.webp';
import smallTree from './compact/kamboja.webp';
import left from './gerbang-kiri.webp';
import right from './gerbang-kanan.webp';
import smallLeft from './compact/gerbang-kiri.webp';
import smallRight from './compact/gerbang-kanan.webp';
import windowFrame from './kusen.webp';
import greeting from './jendela.webp';
import smallGreeting from './compact/jendela.webp';
import cat from './tatap.webp';
import bug from './kumbang.webp';
import mouse from './tetikus.webp';

import gallery from './pintu-gallery.webp';
import studio from './pintu-studio.webp';
import about from './pintu-about.webp';
import contact from './pintu-contact.webp';
import smallGallery from './compact/pintu-gallery.webp';
import smallStudio from './compact/pintu-studio.webp';
import smallAbout from './compact/pintu-about.webp';
import smallContact from './compact/pintu-contact.webp';
import learning from './belajar.webp';
import tools from './alat.webp';
import work from './kerja.webp';
import coffee from './kopi.webp';
import wood from './jati.webp';
import miniature from './kucing-struk.glb?url';

import skyline from './atap.webp';
import galleryCat from './kucing-gallery.webp';
import photo from './galeri-foto.glb?url';
import keyboardCloud from './awan-keyboard.webp';
import robotCloud from './awan-robot.webp';
import studioCat from './kucing-studio.webp';
import robot from './studio-bot.glb?url';
import smallRobot from './bot.webp';
import mountains from './gunung.webp';
import avatar from './awan.webp';
import competition from './kompetisi.webp';
import aboutCat from './kucing-about.webp';
import plane from './about-pesawat.glb?url';
import coast from './pesisir.webp';
import sea from './riak.webp';
import contactCat from './kucing-contact.webp';
import boat from './contact-perahu.glb?url';

async function loadModel(url) {
    const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
    const { scene } = await new GLTFLoader().loadAsync(url);
    return scene;
}

export function getPrintArt(compact) {
    const gateLeft = compact ? smallLeft : left;
    const gateRight = compact ? smallRight : right;
    return {
        gate: { left: gateLeft, right: gateRight, leftPainted: gateLeft, rightPainted: gateRight },
        window: { url: compact ? smallGreeting : greeting, grid: [3, 2], frame: windowFrame },
        cat: { url: cat, grid: [2, 2] },
        tree: compact ? smallTree : tree,
        mouse, bug,
        doors: compact
            ? { gallery: smallGallery, studio: smallStudio, about: smallAbout, contact: smallContact }
            : { gallery, studio, about, contact },
        corridor: { learning, tools, work, coffee, wood, miniature },
        rooms: {
            gallery: { skyline, cat: galleryCat, model: photo },
            studio: { keyboardCloud, robotCloud, cat: studioCat, model: robot, smallRobot },
            about: { mountains, avatar, learning, competition, work, cat: aboutCat, model: plane },
            contact: { coast, sea, cat: contactCat, model: boat },
        },
        loadModel,
    };
}
