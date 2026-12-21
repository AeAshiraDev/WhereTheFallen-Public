// Stock 16px art only. User/project overrides are resolved before this layer.
import {drawAstraBiomes} from './astra-biomes-art.js?v=astra-tiles1';
import {drawAstraTerrain} from './astra-terrain-art.js?v=astra-tiles1';
import {drawAstraFixture} from './astra-fixture-art.js?v=astra-tiles1';
import {drawAstraArchitecture} from './astra-architecture-art.js?v=astra-tiles1';
import {drawAstraEngineering} from './astra-engineering-art.js?v=astra-tiles1';
export function drawAstraBlock(id,ctx){
 return drawAstraEngineering(id,ctx)||drawAstraArchitecture(id,ctx)||drawAstraFixture(id,ctx)||drawAstraBiomes(id,ctx)||drawAstraTerrain(id,ctx);
}
