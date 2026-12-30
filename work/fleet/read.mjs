import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import fs from 'node:fs'
global.self=global
global.createImageBitmap=async()=>({width:1,height:1,close(){}})
export async function read(name){
const input=fs.readFileSync('carwork/'+name+'.glb')
const scene=(await new GLTFLoader().parseAsync(input.buffer.slice(input.byteOffset,input.byteOffset+input.length),'')).scene
scene.updateMatrixWorld(true)
return scene
}
export const bounds=obj=>new T.Box3().setFromObject(obj,true)
