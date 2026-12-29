// 3D renderer, camera and the road bend
const T=THREE,app=$('app');
const U={uX:{value:0},uC:{value:0},uH:{value:0}};
T.Material.prototype.onBeforeCompile=function(s){if(s.vertexShader.indexOf('#include <project_vertex>')<0)return;Object.assign(s.uniforms,U);
 s.vertexShader='uniform float uX;uniform float uC;uniform float uH;\n'+s.vertexShader.replace('#include <project_vertex>','vec4 wp=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nwp=instanceMatrix*wp;\n#endif\nwp=modelMatrix*wp;float ddx=max(wp.x-uX,0.0);wp.z+=uC*ddx*ddx;wp.y+=uH*ddx*ddx;vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;\n#ifdef USE_FOG\nvFogW=wp.xyz;\n#endif')};
const ren=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});ren.setPixelRatio(Math.min(devicePixelRatio,1.6));
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.outputEncoding=T.sRGBEncoding;ren.toneMapping=T.ACESFilmicToneMapping;
ren.domElement.className='gl';app.prepend(ren.domElement);
const cam=new T.PerspectiveCamera(60,1,.2,600);
