import {test,expect} from '@playwright/test';
import {Group,Mesh,BoxGeometry,MeshStandardMaterial} from 'three';
import {batchScenery} from '../src/scene-batching.js';
test('静态场景合批保留世界坐标、材质和阴影',()=>{
 const root=new Group(),child=new Group();child.position.set(10,0,2);root.add(child);
 for(let i=0;i<20;i++){const mesh=new Mesh(new BoxGeometry(1,1,1),new MeshStandardMaterial({color:0x779977}));mesh.position.x=i;mesh.castShadow=true;child.add(mesh);}
 const stats=batchScenery(root);expect(stats).toEqual({before:20,after:1});const merged=root.children.find(o=>o.isMesh);merged.geometry.computeBoundingBox();expect(merged.geometry.boundingBox.min.x).toBeCloseTo(9.5);expect(merged.geometry.boundingBox.max.x).toBeCloseTo(29.5);expect(merged.castShadow).toBeTruthy();
});
test('宗门实际场景减少静态批次数',async({page})=>{
 await page.goto('/');await page.locator('[data-world="begin"]').click();
 await page.waitForTimeout(300);const metrics=await page.evaluate(async()=>{const {renderingMetrics}=await import('/src/world-main.js');return renderingMetrics();});
 expect(metrics.after).toBeLessThan(metrics.before*.3);console.log('宗门渲染指标',metrics);
 await page.screenshot({path:'tests/batched-sect.png'});
});
