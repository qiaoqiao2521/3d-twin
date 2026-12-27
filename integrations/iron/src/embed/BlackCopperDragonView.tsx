import { useEffect, useRef, useState } from 'react';
import { createBlackCopperDragonScene, type DragonPresetId, type DragonSceneHandle } from './blackCopperDragonScene';
import './blackCopperDragon.css';

const CAMERA_BUTTONS: readonly [DragonPresetId, string][] = [
  ['r09', '压近巨物 · R09'],
  ['closeup', '龙首凝瞳'],
  ['temple', '天门山寺'],
  ['overview', '全景盘山'],
];

export default function BlackCopperDragonView() {
  const host = useRef<HTMLDivElement>(null);
  const handleRef = useRef<DragonSceneHandle | null>(null);
  const [status, setStatus] = useState('正在初始化 WebGL 2…');
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preset, setPreset] = useState<DragonPresetId>('r09');
  const [windPaused, setWindPaused] = useState(false);
  const [templeOn, setTempleOn] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let alive = true;
    let instance: DragonSceneHandle | null = null;
    createBlackCopperDragonScene(el, (msg) => alive && setStatus(msg))
      .then((h) => {
        if (!alive) {
          h.dispose();
          return;
        }
        instance = h;
        handleRef.current = h;
        setReady(true);
      })
      .catch((err) => {
        console.error('[BCD]', err);
        if (alive) setError(String(err));
      });
    return () => {
      alive = false;
      instance?.dispose();
      handleRef.current = null;
    };
  }, []);

  const choosePreset = (id: DragonPresetId) => {
    setPreset(id);
    handleRef.current?.setPreset(id);
  };

  const toggleWind = () => {
    const next = !windPaused;
    setWindPaused(next);
    handleRef.current?.setWindPaused(next);
  };

  const toggleTemple = () => {
    const next = !templeOn;
    setTempleOn(next);
    handleRef.current?.setTempleVisible(next);
  };

  const exportPng = async () => {
    const blob = await handleRef.current?.capture();
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'BlackCopperDragon_R09_WebGL.png';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2500);
  };

  return (
    <section className="bcd-view" data-bcd-ready={ready ? 'yes' : 'no'} aria-label="黑铜银鬃龙 · 万壑风生">
      <div ref={host} className="bcd-stage" />
      {!ready && !error && (
        <p className="bcd-status" role="status">{status}</p>
      )}
      {error && (
        <p className="bcd-error" role="alert">加载失败：{error}</p>
      )}
      <footer className="bcd-controls" aria-label="黑铜银鬃龙镜头与场景控制">
        <div className="bcd-title">
          <small>MUQIAO STUDIO · 真实 GLB 资产（已解除 2,480 件限制）</small>
          <strong>黑铜银鬃龙 · 万壑风生 R09</strong>
        </div>
        <div className="bcd-btn-group">
          {CAMERA_BUTTONS.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={preset === id} disabled={!ready} onClick={() => choosePreset(id)}>
              {label}
            </button>
          ))}
        </div>
        <div className="bcd-btn-group">
          <button type="button" aria-pressed={!windPaused} disabled={!ready} onClick={toggleWind}>
            {windPaused ? '恢复行风' : '暂停行风'}
          </button>
          <button type="button" aria-pressed={templeOn} disabled={!ready} onClick={toggleTemple}>
            {templeOn ? '隐藏山寺' : '显示山寺'}
          </button>
          <button type="button" disabled={!ready} onClick={() => void exportPng()}>
            导出静帧
          </button>
        </div>
      </footer>
    </section>
  );
}
