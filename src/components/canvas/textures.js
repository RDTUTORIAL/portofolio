import { RepeatWrapping, SRGBColorSpace } from 'three';

export function repeatTexture(texture) {
    texture.wrapS = texture.wrapT = RepeatWrapping;
}

export function colorTexture(texture) {
    texture.colorSpace = SRGBColorSpace;
}
