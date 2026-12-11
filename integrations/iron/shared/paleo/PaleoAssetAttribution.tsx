import { PALEO_ASSETS, PALEO_ASSET_LICENSE, PALEO_ASSET_PREPARATION } from './assetCreature';
import type { PaleoSpeciesId } from './species';
import { isNativePaleoSpeciesId } from './fieldRecords';

export function PaleoAssetAttribution({ speciesId }: { speciesId: PaleoSpeciesId }) {
  const credit = PALEO_ASSETS[speciesId];
  if (!credit && isNativePaleoSpeciesId(speciesId)) return <p className="paleo-note">当前近景形态由 Earth 与 Iron 的共享模型生成，解剖依据见下方资料；配色、完整软组织与部分体表覆盖仍为复原推断，并非化石扫描。</p>;
  if (!credit) return <p className="paleo-note">当前为基础形态复原，用于识别结构与对照物种；完整皮肤与软组织仍有简化。</p>;
  return <details className="paleo-asset-attribution">
    <summary>模型作者与复原边界</summary>
    <p className="paleo-note"><a href={credit.sourceUrl} target="_blank" rel="noreferrer">{credit.title}</a>，{credit.creator} 创作，使用 <a href={PALEO_ASSET_LICENSE} target="_blank" rel="noreferrer">CC BY 4.0</a> 授权。</p>
    <p className="paleo-note">{credit.preparation} <a href={PALEO_ASSET_PREPARATION} target="_blank" rel="noreferrer">加工来源：SubashRandika / Paleo Sphere</a>。</p>
    <p className="paleo-note">本项目增加两边共用的检视、场景尺寸适配与合成步态预览。{credit.limitation}</p>
  </details>;
}
