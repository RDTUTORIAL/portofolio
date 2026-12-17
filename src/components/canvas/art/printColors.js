import { printArt } from '../../../config/texturePreloadList';

export const tint = color => printArt ? color : '#e0e0e0';

// The door cutouts and the repeating wall panels use different UVs.
// Both are centred on the corridor, so the painted dado lines up in local space.
function paintPlaster(shader) {
    shader.vertexShader = 'varying float wallY;\n' + shader.vertexShader.replace(
        '#include <begin_vertex>', '#include <begin_vertex>\nwallY = position.y;'
    );
    shader.fragmentShader = 'varying float wallY;\n' + shader.fragmentShader.replace(
        '#include <color_fragment>', `#include <color_fragment>
        vec3 plaster = mix(vec3(1., .78, .48), vec3(.98, .52, .25), smoothstep(.45, 1.85, wallY));
        vec3 paint = mix(vec3(.018, .20, .25), vec3(.045, .46, .49), smoothstep(-1.75, -.72, wallY));
        vec3 trim = mix(paint, vec3(.95, .48, .08), smoothstep(-.82, -.81, wallY));
        diffuseColor.rgb *= mix(trim, plaster, smoothstep(-.775, -.765, wallY));`
    );
}

export const wallFinish = printArt ? { onBeforeCompile: paintPlaster } : { color: '#e0e0e0' };
