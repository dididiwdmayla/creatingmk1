/**
 * O aplicativo "Mensagens": identidade própria, igual em todas as skins e
 * fora das variáveis do site de propósito. É outro aplicativo que abriu: verde,
 * com balões, hora e recibos como em qualquer mensageiro, e marca própria. Claro
 * e escuro seguem o aparelho. Mesmas regras da camada: animação só em
 * `transform` e `opacity`, nada de filtro.
 */
export const ESTILO_CONVERSA = `
.msg{--m-fundo:#eaefe7;--m-sup:#fff;--m-texto:#15201a;--m-suave:#5a6a61;--m-borda:#dce4dd;--m-meu:#cdefd3;--m-meu-t:#12241a;--m-meu-s:#47664f;--m-dele:#fff;--m-acento:#127245;--m-leve:#e0f0e5;--m-marca:#127245;--m-marca2:#2f9e63;--m-topo:#14613f;--m-topo-t:#fff;--m-topo-s:#cfe8da;--m-botao:#127245;--m-botao-t:#fff;--m-lido:#1467a8;--m-dia:#fff;--m-alerta:#9a3412;--m-alerta-f:#fdeee2;color-scheme:light}
@media (prefers-color-scheme:dark){.msg{--m-fundo:#0d1411;--m-sup:#151e19;--m-texto:#e7efe9;--m-suave:#9aaaa0;--m-borda:#27342d;--m-meu:#13513a;--m-meu-t:#f0faf3;--m-meu-s:#b2d5c2;--m-dele:#1e2a24;--m-acento:#63cf96;--m-leve:#1d2e25;--m-marca:#63cf96;--m-marca2:#63cf96;--m-topo:#17241d;--m-topo-t:#eef6f0;--m-topo-s:#a5b8ac;--m-botao:#1c8a58;--m-botao-t:#fff;--m-lido:#7cc4f5;--m-dia:#1e2a24;--m-alerta:#fdba74;--m-alerta-f:#3a271b;color-scheme:dark}}
.apx .msg,.apx .msg *{letter-spacing:normal}
.apx .msg{font-family:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",sans-serif;font-size:16px;line-height:1.35;color:var(--m-texto);text-align:start}
.apx .msg :focus-visible{outline:2px solid var(--m-acento);outline-offset:2px}
.msg-tela{position:absolute;left:0;right:0;top:var(--vv-topo,0px);height:var(--vv-altura,100%);display:flex;flex-direction:column;background:var(--m-sup);overflow:hidden;animation:msg-entra .32s cubic-bezier(.2,.8,.2,1) both}
.msg-fundo{position:absolute;inset:0;background:rgba(0,0,0,.5);animation:apx-surge .2s ease-out both}
.apx-dialogo[data-saindo] .msg-tela{animation:msg-sai .17s ease-in both}
.apx-dialogo[data-saindo] .msg-fundo{animation:apx-some .17s ease-in both}
.msg-app{flex:none;display:flex;align-items:center;gap:7px;padding:calc(6px + env(safe-area-inset-top)) 14px 4px;font-size:13px;font-weight:600;color:var(--m-topo-s);background:var(--m-topo)}
.msg-app b{font-weight:600;color:var(--m-topo-t)}
.msg-app svg{color:var(--m-topo-t)}
.msg-demo{margin-inline-start:auto;font-size:12px;font-weight:600;line-height:1;color:var(--m-topo-t);border:1px solid currentColor;border-radius:4px;padding:4px 7px}
.msg-topo{flex:none;display:flex;align-items:center;gap:4px;padding:2px 8px 9px 2px;background:var(--m-topo);color:var(--m-topo-t)}
.msg-topo .msg-ico{color:var(--m-topo-t)}
.msg-topo .msg-ico:active{background:rgba(255,255,255,.14)}
.msg-topo .msg-sub,.msg-topo .msg-sub[data-vivo]{color:var(--m-topo-s)}
.msg-topo :focus-visible{outline-color:var(--m-topo-t)}
.msg-ico{flex:none;display:grid;place-items:center;width:44px;height:44px;border-radius:50%;color:var(--m-acento)}
.msg-ico:active{background:var(--m-leve)}
.msg-quem{flex:1;min-width:0;display:flex;align-items:center;gap:10px;min-height:46px}
.msg-foto{flex:none;width:42px;height:42px;border-radius:50%;object-fit:cover;background:var(--m-leve);color:var(--m-acento);display:grid;place-items:center;font-weight:700;font-size:16px;overflow:hidden}
.msg-foto[data-g]{width:104px;height:104px;border-radius:50%;font-size:38px}
.msg-nomes{min-width:0;display:block}
.msg-nome{display:block;font-weight:600;font-size:17px;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.msg-sub{display:block;font-size:13px;color:var(--m-suave);line-height:1.25;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.msg-sub[data-vivo]{color:var(--m-acento);font-weight:500}
.msg-faixa{flex:none;display:flex;align-items:center;gap:10px;padding:8px 14px;background:var(--m-leve);font-size:14px;line-height:1.3}
.msg-faixa>span{flex:1;min-width:0}
.msg-faixa[data-alerta]{background:var(--m-alerta-f);color:var(--m-alerta);font-weight:600}
.msg-chapa{flex:none;min-height:44px;padding:0 14px;border-radius:11px;background:var(--m-botao);color:var(--m-botao-t);font-weight:600;font-size:14px}
.msg-meio{position:relative;flex:1;min-height:0;background:var(--m-fundo)}
.msg-rolo{position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;overflow-anchor:none;padding:10px 12px 12px;display:flex;flex-direction:column}
.msg-rolo>:first-child{margin-top:auto}
.msg-dia{align-self:center;margin:12px 0 8px;padding:5px 11px;border-radius:9px;background:var(--m-dia);box-shadow:0 1px 1px rgba(10,30,20,.12);font-size:12.5px;font-weight:500;color:var(--m-suave)}
.msg-linha{position:relative;display:flex;flex-direction:column;align-items:flex-start;max-width:100%;padding-top:2px;touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.msg-linha[data-meu]{align-items:flex-end}
.msg-linha[data-primeira]{padding-top:9px}
.msg-linha[data-nova]{animation:msg-chega .22s ease-out both}
.msg-autor{font-size:12px;color:var(--m-suave);margin:0 6px 3px}
.msg-arrasta{position:relative;display:flex;flex-direction:column;align-items:inherit;max-width:82%;will-change:auto}
.msg-balao{position:relative;max-width:100%;background:var(--m-dele);color:var(--m-texto);border-radius:11px;padding:7px 10px 7px;box-shadow:0 1px 1px rgba(10,30,20,.14);overflow-wrap:anywhere;white-space:pre-wrap}
.msg-linha[data-primeira]:not([data-meu]) .msg-balao{border-top-left-radius:3px}
.msg-linha[data-meu] .msg-balao{background:var(--m-meu);color:var(--m-meu-t)}
.msg-linha[data-meu][data-primeira] .msg-balao{border-top-right-radius:3px}
.msg-hora{float:right;margin:7px -2px -3px 10px;font-size:11.5px;line-height:1;color:var(--m-suave);white-space:nowrap}
.msg-linha[data-meu] .msg-hora{color:var(--m-meu-s)}
.msg-recibo{display:inline-block;width:17px;height:11px;margin-inline-start:4px;vertical-align:-1px}
.msg-recibo[data-lido]{color:var(--m-lido)}
.msg-balao[data-midia]{padding:4px}
.msg-balao[data-midia] .msg-hora{margin:5px 8px 3px 10px}
.msg-estado{font-size:12px;color:var(--m-suave);margin:3px 6px 0}
.msg-cita{display:block;width:100%;text-align:start;border-inline-start:3px solid var(--m-marca2);background:rgba(127,110,120,.14);border-radius:6px;padding:4px 8px;margin:0 0 5px;font-size:14px;line-height:1.3;max-height:44px;overflow:hidden}
.msg-linha[data-meu] .msg-cita{background:rgba(20,80,50,.12)}
.msg-cita b{display:block;font-size:12.5px;font-weight:600}
.msg-reacoes{display:flex;gap:3px;margin:-7px 8px 2px;position:relative;z-index:1;font-size:14px;line-height:1}
.msg-reacoes span{background:var(--m-sup);border:1px solid var(--m-borda);border-radius:999px;padding:3px 6px}
.msg-opcoes{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;max-width:92%}
.msg-opcao{min-height:44px;padding:8px 15px;border-radius:14px;border:1.5px solid var(--m-acento);color:var(--m-acento);background:var(--m-sup);font-weight:600;font-size:15px;line-height:1.2;display:inline-flex;align-items:center;gap:8px;text-align:center}
.msg-opcao:active{background:var(--m-leve)}
.msg-opcao[data-cheia]{background:var(--m-botao);border-color:var(--m-botao);color:var(--m-botao-t)}
.msg-opcao:disabled{border-color:var(--m-borda);color:var(--m-suave);background:transparent}
.msg-solto{min-height:44px;padding:0 4px;color:var(--m-acento);font-size:14px;font-weight:600;text-decoration:underline;text-underline-offset:3px}
.msg-imagem{display:block;width:230px;max-width:100%;max-height:300px;object-fit:cover;border-radius:15px;background:var(--m-leve)}
.msg-espera{display:grid;place-items:center;width:230px;height:150px;border-radius:15px;background:var(--m-leve);color:var(--m-suave);font-size:13px;padding:12px;text-align:center}
.msg-audio{display:flex;align-items:center;gap:8px;width:226px;padding:2px 6px 0 2px}
.msg-audio button{flex:none;display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:rgba(127,110,120,.18)}
.msg-linha[data-meu] .msg-audio button{background:rgba(20,80,50,.16)}
.msg-trilha{flex:1;height:4px;border-radius:2px;background:rgba(127,110,120,.32);overflow:hidden}
.msg-linha[data-meu] .msg-trilha{background:rgba(20,80,50,.26)}
.msg-trilha i{display:block;height:100%;background:currentColor;transform-origin:0 50%}
[dir=rtl] .msg-trilha i{transform-origin:100% 50%}
.msg-tempo{font-size:12.5px;font-variant-numeric:tabular-nums}
.msg-cartao{width:240px;max-width:100%;padding:8px 10px 4px}
.msg-cartao b{display:block;font-weight:600;font-size:16px}
.msg-cartao span{display:block;font-size:15px;margin-top:2px}
.msg-mapa{display:block;width:240px;max-width:100%;height:112px;border-radius:14px;overflow:hidden;background:#dcd6cf}
.msg-mapa svg{display:block;width:100%;height:100%}
.msg-legenda{display:block;padding:6px 8px 0}
.msg-elo{display:inline-flex;align-items:center;min-height:36px;padding:0 8px;font-weight:600;font-size:14px;text-decoration:underline;text-underline-offset:3px;color:inherit}
.msg-digita{display:inline-flex;gap:4px;align-items:center;background:var(--m-dele);border-radius:11px;padding:13px 14px;margin-top:9px;align-self:flex-start}
.msg-digita i{width:7px;height:7px;border-radius:50%;background:var(--m-suave);animation:msg-pula 1.1s ease-in-out infinite}
.msg-digita i:nth-child(2){animation-delay:.15s}
.msg-digita i:nth-child(3){animation-delay:.3s}
.msg-fim{position:absolute;right:12px;bottom:12px;display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:var(--m-sup);color:var(--m-acento);border:1px solid var(--m-borda);box-shadow:0 2px 8px rgba(0,0,0,.16)}
.msg-fim b{position:absolute;top:-6px;right:-4px;min-width:20px;height:20px;border-radius:10px;background:var(--m-botao);color:var(--m-botao-t);font-size:12px;line-height:20px;text-align:center;padding:0 5px}
.msg-pe{flex:none;background:var(--m-fundo);padding:6px 6px calc(6px + env(safe-area-inset-bottom))}
.msg-prontas{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding:2px 6px 8px;overscroll-behavior-x:contain}
.msg-prontas::-webkit-scrollbar{display:none}
.msg-pronta{flex:none;min-height:44px;padding:0 13px;border-radius:12px;background:var(--m-leve);color:var(--m-acento);font-weight:600;font-size:14px;white-space:nowrap}
.msg-respondendo{display:flex;align-items:center;gap:6px;margin:0 6px 6px;border-inline-start:3px solid var(--m-marca2);padding-inline-start:9px;font-size:14px}
.msg-respondendo span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--m-suave)}
.msg-barra{display:flex;align-items:flex-end;gap:2px}
.msg-campo{flex:1;min-width:0;display:flex;align-items:flex-end;border:1px solid var(--m-borda);background:var(--m-sup);border-radius:23px}
.apx .msg textarea{flex:1;min-width:0;resize:none;border:0;background:none;color:inherit;font:inherit;font-size:16px;line-height:1.35;padding:11px 4px;margin:0;max-height:120px;outline:none;border-radius:0;appearance:none}
.apx .msg textarea:focus-visible{outline:none}
.apx .msg textarea::placeholder{color:var(--m-suave);opacity:1}
.msg-campo:focus-within{border-color:var(--m-acento)}
.msg-manda{flex:none;display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:var(--m-botao);color:var(--m-botao-t)}
.msg-manda:active{transform:scale(.94)}
.msg-gravando{flex:1;display:flex;align-items:center;gap:10px;min-height:44px;padding:0 8px;font-variant-numeric:tabular-nums}
.msg-gravando i{width:11px;height:11px;border-radius:50%;background:#d1383d;animation:apx-pulsa 1.2s ease-in-out infinite}
.msg-gravando span{flex:1;min-width:0;font-size:15px;color:var(--m-suave);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.msg-gaveta{display:grid;gap:4px;padding:8px 6px 4px}
.msg-emojis{grid-template-columns:repeat(8,1fr);max-height:190px;overflow-y:auto;overscroll-behavior:contain}
.msg-emojis button{height:42px;font-size:25px;line-height:1;text-align:center}
.msg-anexos{grid-template-columns:repeat(4,1fr)}
.msg-anexos button{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:13px;padding:8px 2px;color:var(--m-texto)}
.msg-anexos button>span{display:grid;place-items:center;width:52px;height:52px;border-radius:50%;background:var(--m-leve);color:var(--m-acento)}
.msg-veu{position:absolute;inset:0;z-index:5;background:rgba(0,0,0,.42);animation:apx-surge .16s ease-out both}
.msg-baixo{position:absolute;left:0;right:0;bottom:0;z-index:6;max-height:78%;display:flex;flex-direction:column;background:var(--m-sup);border-radius:20px 20px 0 0;padding:6px 0 calc(8px + env(safe-area-inset-bottom));animation:apx-sobe .26s cubic-bezier(.2,.8,.2,1) both}
.msg-baixo header{display:flex;align-items:center;justify-content:space-between;padding:4px 6px 4px 18px;font-weight:600;font-size:17px}
.msg-baixo ul{overflow-y:auto;overscroll-behavior:contain}
.msg-escolha{display:flex;width:100%;justify-content:space-between;align-items:baseline;gap:14px;min-height:50px;padding:13px 18px;border-top:1px solid var(--m-borda)}
.msg-escolha:active{background:var(--m-leve)}
.msg-escolha b{font-weight:500;min-width:0;overflow-wrap:anywhere}
.msg-escolha span{flex:none;max-width:45%;color:var(--m-suave);font-size:15px;text-align:end}
.msg-menu{position:absolute;z-index:6;left:12px;right:12px;display:flex;flex-direction:column;gap:6px;pointer-events:none;align-items:flex-start;animation:msg-chega .16s ease-out both}
.msg-menu[data-meu]{align-items:flex-end}
.msg-menu>*{pointer-events:auto;background:var(--m-sup);border:1px solid var(--m-borda);border-radius:16px;box-shadow:0 8px 24px rgba(0,0,0,.24)}
.msg-reage{display:flex;padding:3px}
.msg-reage button{width:44px;height:44px;font-size:25px;line-height:1;text-align:center;border-radius:13px}
.msg-reage button[aria-pressed=true]{background:var(--m-leve)}
.msg-acao{display:flex;align-items:center;gap:10px;min-height:46px;padding:0 16px}
.msg-tosta{position:absolute;z-index:7;left:50%;bottom:86px;transform:translateX(-50%);max-width:86%;background:var(--m-texto);color:var(--m-sup);border-radius:12px;padding:10px 15px;font-size:14px;animation:apx-surge .16s ease-out both}
.msg-perfil{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;background:var(--m-fundo);padding-bottom:calc(20px + env(safe-area-inset-bottom))}
.msg-capa{display:flex;flex-direction:column;align-items:center;gap:10px;padding:26px 20px 22px;background:var(--m-sup);text-align:center}
.msg-capa h2{font-size:23px;font-weight:700;line-height:1.2;overflow-wrap:anywhere}
.msg-dado{display:flex;gap:14px;padding:15px 18px;margin-top:8px;background:var(--m-sup);color:var(--m-texto)}
.msg-dado>svg{flex:none;color:var(--m-acento)}
.msg-dado>div{flex:1;min-width:0}
.msg-dado h3{font-size:13px;color:var(--m-suave);margin-bottom:4px}
.msg-tabela{display:grid;grid-template-columns:auto 1fr;gap:3px 18px;font-size:15px}
.msg-tabela dd,.msg-tabela dt{margin:0}
.msg-servicos li{display:flex;justify-content:space-between;gap:14px;padding:6px 0;font-size:15px}
.msg-servicos span{color:var(--m-suave);text-align:end;max-width:45%}
.msg-lista{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain}
.msg-contato{display:flex;width:100%;gap:12px;align-items:center;padding:12px 14px;min-height:76px;border-bottom:1px solid var(--m-borda)}
.msg-contato:active{background:var(--m-leve)}
.msg-contato .msg-foto{width:50px;height:50px;border-radius:16px;font-size:19px}
.msg-resumo{flex:1;min-width:0;display:block}
.msg-resumo>span{display:flex;align-items:baseline;gap:8px}
.msg-resumo time{margin-inline-start:auto;flex:none;font-size:12.5px;color:var(--m-suave)}
.msg-previa{flex:1;min-width:0;display:block;font-size:14.5px;color:var(--m-suave);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:2px}
.msg-conta{flex:none;min-width:21px;height:21px;border-radius:11px;background:var(--m-botao);color:var(--m-botao-t);font-size:12.5px;font-weight:600;line-height:21px;text-align:center;padding:0 6px}
.msg-tags{display:flex;flex-wrap:wrap;gap:5px;margin-top:5px}
.msg-tag{font-size:12px;font-weight:600;line-height:1;padding:4px 7px;border-radius:5px;background:var(--m-leve);color:var(--m-acento)}
.msg-tag[data-t=precisa]{background:var(--m-alerta-f);color:var(--m-alerta)}
.msg-tag[data-t=exemplo]{background:transparent;color:var(--m-suave);padding-inline:0;font-weight:500}
.msg-titulo{flex:1;font-size:21px;font-weight:700;padding-inline-start:12px}
.msg-vazio{padding:22px 18px;color:var(--m-suave);font-size:15px}
.apx-conversas{border-radius:var(--rc);overflow:hidden;border:1px solid var(--m-borda);background:var(--m-sup)}
.apx-conversas .msg-contato{border-bottom:0}
.apx-conversas .msg-app{padding-top:10px}
.msg-planob{padding:8px 14px;font-size:14.5px;border-top:1px solid var(--m-borda)}
.msg-planob p{color:var(--m-suave)}
.msg-planob[data-alerta]{background:var(--m-alerta-f)}
.msg-planob[data-alerta] p{color:var(--m-alerta);font-weight:600}
.msg-planob ul{margin-top:8px;max-height:46vh;overflow-y:auto;overscroll-behavior:contain;background:var(--m-sup);border-radius:12px;border:1px solid var(--m-borda)}
.msg-planob li{display:flex;align-items:center;gap:12px;padding:10px 12px}
.msg-planob li+li{border-top:1px solid var(--m-borda)}
.msg-planob li>span{flex:1;min-width:0;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--m-suave);-webkit-user-select:text;user-select:text}
.msg-planob li b{display:block;font-weight:600;color:var(--m-texto)}
.msg-pe .msg-planob{border-top:0;padding:2px 8px 6px}
@keyframes msg-entra{from{transform:translateY(7%) scale(.9);opacity:0}}
@keyframes msg-sai{to{transform:translateY(7%) scale(.9);opacity:0}}
@keyframes msg-chega{from{transform:translateY(8px);opacity:0}}
@keyframes msg-pula{0%,60%,100%{opacity:.35}30%{transform:translateY(-4px)}}
`;
