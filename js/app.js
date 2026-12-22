/* ==========================================================================
   geo.fenix.ninja — Lógica Interactiva de la Guía AI Discovery (SEO + AEO + GEO)
   100 % client-side · cero dependencias externas
   ========================================================================== */

(() => {
  'use strict';

  const DATA = window.GUIDE_DATA;
  if (!DATA) return;

  const LS_PFX = 'geo_ai_discovery_v1_';
  const lsGet = (key, fallback) => {
    try {
      const raw = localStorage.getItem(LS_PFX + key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  };
  const lsSet = (key, val) => {
    try {
      localStorage.setItem(LS_PFX + key, JSON.stringify(val));
    } catch {
      /* noop */
    }
  };

  const escapeHtml = (str) =>
    String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  const showToast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  };

  const fallbackCopy = (text, onDone) => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
    } catch {
      /* noop */
    }
    document.body.removeChild(ta);
    onDone();
  };

  const copyTextSafe = (text, triggerBtn) => {
    const markCopied = () => {
      showToast('✓ Copiado al portapapeles');
      if (triggerBtn) {
        const original = triggerBtn.dataset.origLabel || triggerBtn.textContent;
        triggerBtn.dataset.origLabel = original;
        triggerBtn.textContent = '✓ Copiado';
        triggerBtn.classList.add('is-copied');
        clearTimeout(triggerBtn._copyTimer);
        triggerBtn._copyTimer = setTimeout(() => {
          triggerBtn.textContent = original;
          triggerBtn.classList.remove('is-copied');
        }, 1600);
      }
    };

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(markCopied).catch(() => fallbackCopy(text, markCopied));
    } else {
      fallbackCopy(text, markCopied);
    }
  };

  // Delegación global de botones .code-copy
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.code-copy');
    if (!btn) return;
    const targetId = btn.dataset.copyTarget;
    const target = targetId ? document.getElementById(targetId) : null;
    if (target) {
      copyTextSafe(target.textContent || '', btn);
    }
  });

  // =========================================================================
  // Navegación por Tabs + Drawer móvil/tablet (<= 1240px)
  // =========================================================================
  const navEl = document.getElementById('geo-nav');
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileLabel = document.getElementById('mobile-active-tab');
  const tabBtns = Array.from(document.querySelectorAll('.tab-btn'));
  const tabPanels = Array.from(document.querySelectorAll('.tab-panel'));
  const validTabs = new Set(tabBtns.map((b) => b.dataset.tab));
  const tabAliases = { 'caso-fenix': 'caso' };
  const resolveTabId = (raw) => {
    const key = String(raw || '').toLowerCase();
    const mapped = tabAliases[key] || key;
    return validTabs.has(mapped) ? mapped : null;
  };

  const setDrawerOpen = (open) => {
    if (!navEl || !menuBtn) return;
    navEl.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  };

  const activateTab = (tabId, updateHash = true, opts = {}) => {
    const nextTab = validTabs.has(tabId) ? tabId : 'geo';
    if (!opts.fromTour && window.GEO_AUDIO && typeof window.GEO_AUDIO.pauseIfOtherTab === 'function') {
      window.GEO_AUDIO.pauseIfOtherTab(nextTab);
    }
    tabBtns.forEach((btn) => {
      const isCurrent = btn.dataset.tab === nextTab;
      btn.classList.toggle('active', isCurrent);
      btn.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
      if (isCurrent && mobileLabel) {
        mobileLabel.textContent = btn.textContent.trim();
      }
    });
    tabPanels.forEach((panel) => {
      panel.classList.toggle('active', panel.id === 'tab-' + nextTab);
    });
    setDrawerOpen(false);
    if (updateHash && window.location.hash !== '#' + nextTab) {
      try {
        history.replaceState(null, '', '#' + nextTab);
      } catch {
        /* noop */
      }
    }
    if (opts.scrollTop) {
      try {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch {
        window.scrollTo(0, 0);
      }
    }
  };

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => activateTab(btn.dataset.tab, true, { scrollTop: true }));
  });

  if (menuBtn) {
    menuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = navEl && navEl.classList.contains('is-open');
      setDrawerOpen(!isOpen);
    });
  }

  document.addEventListener('click', (e) => {
    if (navEl && navEl.classList.contains('is-open')) {
      if (!navEl.contains(e.target) && (!menuBtn || !menuBtn.contains(e.target))) {
        setDrawerOpen(false);
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      setDrawerOpen(false);
    }
  });

  window.addEventListener('hashchange', () => {
    const h = resolveTabId(window.location.hash.replace('#', ''));
    if (h) activateTab(h, false, { scrollTop: true });
  });

  // =========================================================================
  // Tab 1: Diagrama de flujo + Inspector Pack SEO+GEO
  // =========================================================================
  const flowDetailEl = document.getElementById('flow-node-detail');
  const renderFlowNode = (nodeId) => {
    const item = DATA.flowNodes[nodeId] || DATA.flowNodes.crawler;
    if (!flowDetailEl || !item) return;
    flowDetailEl.innerHTML =
      '<strong>' + escapeHtml(item.title) + '</strong> ' +
      '<span class="badge" style="margin-left:6px;">' + escapeHtml(item.badge) + '</span>' +
      '<p style="margin-top:6px;">' + escapeHtml(item.detail) + '</p>';
  };

  document.querySelectorAll('[data-flow-node]').forEach((node) => {
    const select = () => renderFlowNode(node.dataset.flowNode);
    node.addEventListener('click', select);
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        select();
      }
    });
  });
  renderFlowNode('crawler');

  const packTabsEl = document.getElementById('pack-tabs');
  const packInspectorEl = document.getElementById('pack-inspector');
  let activePackId = DATA.packArtifacts[0].id;

  const renderPackInspector = () => {
    if (!packTabsEl || !packInspectorEl) return;
    packTabsEl.innerHTML = DATA.packArtifacts
      .map(
        (art) =>
          '<button type="button" class="btn btn-sm' +
          (art.id === activePackId ? ' active' : '') +
          '" data-pack-id="' +
          escapeHtml(art.id) +
          '" role="tab" aria-selected="' +
          (art.id === activePackId ? 'true' : 'false') +
          '">' +
          escapeHtml(art.label) +
          '</button>'
      )
      .join('');

    const item = DATA.packArtifacts.find((a) => a.id === activePackId) || DATA.packArtifacts[0];
    packInspectorEl.innerHTML =
      '<div class="callout" style="margin-bottom:12px;">' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:6px;">' +
      '<strong>Ruta: <code>' + escapeHtml(item.path) + '</code></strong>' +
      '<span class="badge badge-muted">MIME: ' + escapeHtml(item.mime) + '</span>' +
      '</div>' +
      '<p>' + escapeHtml(item.purpose) + '</p>' +
      '</div>' +
      '<div class="code-box">' +
      '<button type="button" class="code-copy" data-copy-target="pack-code-pre">Copiar</button>' +
      '<pre id="pack-code-pre">' + escapeHtml(item.code) + '</pre>' +
      '</div>';
  };

  if (packTabsEl) {
    packTabsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pack-id]');
      if (!btn) return;
      activePackId = btn.dataset.packId;
      renderPackInspector();
    });
  }
  renderPackInspector();

  // =========================================================================
  // Tab 2: Diagrama Migración + Repositorio Puente + Simulador de Fallos
  // =========================================================================
  const migDetailEl = document.getElementById('mig-node-detail');
  const renderMigNode = (nodeId) => {
    const item = DATA.migrationNodes[nodeId] || DATA.migrationNodes.bridge;
    if (!migDetailEl || !item) return;
    migDetailEl.innerHTML =
      '<strong>' + escapeHtml(item.title) + '</strong>' +
      '<p style="margin-top:6px;">' + escapeHtml(item.detail) + '</p>';
  };

  document.querySelectorAll('[data-mig-node]').forEach((node) => {
    const select = () => renderMigNode(node.dataset.migNode);
    node.addEventListener('click', select);
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        select();
      }
    });
  });
  renderMigNode('bridge');

  const bridgePreEl = document.getElementById('bridge-code-pre');
  if (bridgePreEl) {
    bridgePreEl.textContent = DATA.bridgeRepoCode;
  }

  const scenarioTabsEl = document.getElementById('scenario-tabs');
  const scenarioOutEl = document.getElementById('scenario-output');
  let activeScenarioId = DATA.failureScenarios[0].id;

  const renderScenario = () => {
    if (!scenarioTabsEl || !scenarioOutEl) return;
    scenarioTabsEl.innerHTML = DATA.failureScenarios
      .map(
        (sc) =>
          '<button type="button" class="btn btn-sm' +
          (sc.id === activeScenarioId ? ' active' : '') +
          '" data-scenario-id="' +
          escapeHtml(sc.id) +
          '" role="tab" aria-selected="' +
          (sc.id === activeScenarioId ? 'true' : 'false') +
          '">' +
          escapeHtml(sc.label) +
          '</button>'
      )
      .join('');

    const sc = DATA.failureScenarios.find((s) => s.id === activeScenarioId) || DATA.failureScenarios[0];
    scenarioOutEl.innerHTML =
      '<div class="callout callout-accent" style="margin-bottom:14px;">' +
      '<strong>' + escapeHtml(sc.title) + '</strong>' +
      '<p class="scenario-explain" style="margin-top:6px;">' + escapeHtml(sc.cause) + '</p>' +
      '</div>' +
      '<div class="grid-2">' +
      '<div class="code-block-wrap">' +
      '<div class="code-label"><span>Síntoma observable (<code>curl</code>)</span><span class="badge badge-muted">Diagnóstico</span></div>' +
      '<div class="code-box">' +
      '<button type="button" class="code-copy" data-copy-target="sc-symptom-pre">Copiar</button>' +
      '<pre id="sc-symptom-pre">' + escapeHtml(sc.symptom) + '</pre>' +
      '</div>' +
      '</div>' +
      '<div class="code-block-wrap">' +
      '<div class="code-label"><span>' + escapeHtml(sc.fixLabel) + '</span><span class="badge">Parche exacto</span></div>' +
      '<div class="code-box">' +
      '<button type="button" class="code-copy" data-copy-target="sc-fix-pre">Copiar</button>' +
      '<pre id="sc-fix-pre">' + escapeHtml(sc.fixCode) + '</pre>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '<div class="code-block-wrap" style="margin-top:12px;">' +
      '<div class="code-label"><span>Comando de verificación post-fix</span></div>' +
      '<div class="code-box">' +
      '<button type="button" class="code-copy" data-copy-target="sc-verify-pre">Copiar</button>' +
      '<pre id="sc-verify-pre">' + escapeHtml(sc.verify) + '</pre>' +
      '</div>' +
      '</div>';
  };

  if (scenarioTabsEl) {
    scenarioTabsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-scenario-id]');
      if (!btn) return;
      activeScenarioId = btn.dataset.scenarioId;
      renderScenario();
    });
  }
  renderScenario();

  // =========================================================================
  // Tab 3: Industria + Matriz buscable/filtrable de Bots IA
  // =========================================================================
  const approachesEl = document.getElementById('industry-approaches-grid');
  if (approachesEl) {
    approachesEl.innerHTML = DATA.industryApproaches
      .map(
        (app) =>
          '<article class="mini-card' +
          (app.id === 'open-geo' ? ' mini-card--accent' : '') +
          '">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
          '<h4>' + escapeHtml(app.name) + '</h4>' +
          '<span class="badge' + (app.id === 'open-geo' ? '' : ' badge-muted') + '">' +
          escapeHtml(app.id === 'open-geo' ? 'Patrón fenix.ninja' : 'Enfoque sector') +
          '</span>' +
          '</div>' +
          '<p><strong>Patrón:</strong> <code>' + escapeHtml(app.pattern) + '</code></p>' +
          '<p><strong>Quién lo usa:</strong> ' + escapeHtml(app.adoption) + '</p>' +
          '<p><strong>Ventajas:</strong> ' + escapeHtml(app.pros) + '</p>' +
          '<p><strong>Riesgos:</strong> ' + escapeHtml(app.cons) + '</p>' +
          '</article>'
      )
      .join('');
  }

  const botFilterContainer = document.getElementById('bot-filter-btns');
  const botSearchInput = document.getElementById('bot-search');
  const botsTbody = document.getElementById('bots-table-body');
  let activeBotCat = 'all';
  let botSearchTerm = '';

  const renderBotsMatrix = () => {
    if (!botsTbody) return;
    const q = botSearchTerm.trim().toLowerCase();
    const rows = DATA.aiBotsMatrix.filter((bot) => {
      const matchCat = activeBotCat === 'all' || bot.category === activeBotCat;
      const matchQ =
        !q ||
        bot.ua.toLowerCase().includes(q) ||
        bot.operator.toLowerCase().includes(q) ||
        bot.categoryLabel.toLowerCase().includes(q) ||
        bot.notes.toLowerCase().includes(q);
      return matchCat && matchQ;
    });

    if (rows.length === 0) {
      botsTbody.innerHTML =
        '<tr><td colspan="6" style="text-align:center;padding:18px;">No hay bots que coincidan con tu filtro actual.</td></tr>';
      return;
    }

    botsTbody.innerHTML = rows
      .map(
        (bot) =>
          '<tr>' +
          '<td><code>' + escapeHtml(bot.ua) + '</code></td>' +
          '<td><strong>' + escapeHtml(bot.operator) + '</strong></td>' +
          '<td>' + escapeHtml(bot.categoryLabel) + '</td>' +
          '<td class="mono">' + escapeHtml(bot.js) + '</td>' +
          '<td><span class="badge' +
          (bot.policy.includes('recomendado') || bot.policy.includes('obligatorio') ? '' : ' badge-muted') +
          '">' + escapeHtml(bot.policy) + '</span></td>' +
          '<td>' + escapeHtml(bot.notes) + '</td>' +
          '</tr>'
      )
      .join('');
  };

  if (botFilterContainer) {
    botFilterContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-bot-cat]');
      if (!btn) return;
      activeBotCat = btn.dataset.botCat;
      botFilterContainer.querySelectorAll('[data-bot-cat]').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      renderBotsMatrix();
    });
  }

  if (botSearchInput) {
    botSearchInput.addEventListener('input', (e) => {
      botSearchTerm = e.target.value || '';
      renderBotsMatrix();
    });
  }
  renderBotsMatrix();

  // =========================================================================
  // Tab 4: Selector Interactivo de Playbooks (8 plataformas + Cloudflare Fix)
  // =========================================================================
  const playbookTabsEl = document.getElementById('playbook-tabs');
  const playbookDetailEl = document.getElementById('playbook-detail');
  let activePlaybookId = DATA.platformPlaybooks[0].id;

  const renderPlaybooks = () => {
    if (!playbookTabsEl || !playbookDetailEl) return;
    playbookTabsEl.innerHTML = DATA.platformPlaybooks
      .map(
        (pb) =>
          '<button type="button" class="btn btn-sm' +
          (pb.id === activePlaybookId ? ' active' : '') +
          '" data-playbook-id="' +
          escapeHtml(pb.id) +
          '" role="tab" aria-selected="' +
          (pb.id === activePlaybookId ? 'true' : 'false') +
          '">' +
          escapeHtml(pb.name) +
          '</button>'
      )
      .join('');

    const pb = DATA.platformPlaybooks.find((p) => p.id === activePlaybookId) || DATA.platformPlaybooks[0];
    const blocksHtml = pb.blocks
      .map((blk, idx) => {
        const preId = 'pb-code-' + pb.id + '-' + idx;
        return (
          '<div class="code-block-wrap">' +
          '<div class="code-label">' +
          '<span>' + escapeHtml(blk.label) + '</span>' +
          '<span class="badge badge-muted">' + escapeHtml(blk.filename) + '</span>' +
          '</div>' +
          '<div class="code-box">' +
          '<button type="button" class="code-copy" data-copy-target="' + escapeHtml(preId) + '">Copiar</button>' +
          '<pre id="' + escapeHtml(preId) + '">' + escapeHtml(blk.code) + '</pre>' +
          '</div>' +
          '</div>'
        );
      })
      .join('');

    const gotchasHtml = pb.gotchas
      .map((g) => '<li>' + escapeHtml(g) + '</li>')
      .join('');

    playbookDetailEl.innerHTML =
      '<article class="card">' +
      '<div class="card-header">' +
      '<div>' +
      '<h3 class="card-title">' + escapeHtml(pb.name) + ' — Playbook AI Discovery</h3>' +
      '<p class="card-sub">' + escapeHtml(pb.summary) + '</p>' +
      '</div>' +
      '<span class="badge">' + escapeHtml(pb.stack) + '</span>' +
      '</div>' +
      '<div class="callout callout-accent" style="margin-bottom:16px;">' +
      '<strong>Puntos críticos antes de desplegar en ' + escapeHtml(pb.name) + ':</strong>' +
      '<ul class="bullet-list" style="margin-top:8px;">' + gotchasHtml + '</ul>' +
      '</div>' +
      '<div class="grid-2 playbook-blocks">' + blocksHtml + '</div>' +
      '<div class="code-block-wrap" style="margin-top:16px;">' +
      '<div class="code-label"><span>Verificación inmediata con <code>curl</code></span><span class="badge">Test HTTP</span></div>' +
      '<div class="code-box">' +
      '<button type="button" class="code-copy" data-copy-target="pb-verify-pre">Copiar</button>' +
      '<pre id="pb-verify-pre">' + escapeHtml(pb.verifyCmd) + '</pre>' +
      '</div>' +
      '</div>' +
      '</article>';
  };

  if (playbookTabsEl) {
    playbookTabsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-playbook-id]');
      if (!btn) return;
      activePlaybookId = btn.dataset.playbookId;
      renderPlaybooks();
    });
  }
  renderPlaybooks();

  // =========================================================================
  // Tab 5: Checklist interactivo de Auditoría (localStorage + Export .md)
  // =========================================================================
  const auditGroupsEl = document.getElementById('audit-groups');
  const auditSummaryEl = document.getElementById('audit-summary-label');
  const auditProgFillEl = document.getElementById('audit-prog-fill');
  const auditProgBarEl = document.getElementById('audit-progressbar');
  const btnAuditReset = document.getElementById('btn-audit-reset');
  const btnAuditExport = document.getElementById('btn-audit-export');
  const curlSuitePreEl = document.getElementById('curl-suite-pre');

  if (curlSuitePreEl) {
    curlSuitePreEl.textContent = DATA.curlSuite;
  }

  // Bloque Servidor MCP (ai-discovery-mcp) en Tab 5
  if (DATA.mcpServer) {
    const mcpPrivacyEl = document.getElementById('mcp-privacy-note');
    const mcpIdeTabsEl = document.getElementById('mcp-ide-tabs');
    const mcpIdeBadgeEl = document.getElementById('mcp-ide-badge');
    const mcpIdeMetaEl = document.getElementById('mcp-ide-meta');
    const mcpConfigPreEl = document.getElementById('mcp-config-pre');
    const mcpChatPromptsEl = document.getElementById('mcp-chat-prompts');
    const mcpToolsGridEl = document.getElementById('mcp-tools-grid');
    const mcpPromptsListEl = document.getElementById('mcp-prompts-list');
    const mcpResourcesListEl = document.getElementById('mcp-resources-list');

    if (mcpPrivacyEl) mcpPrivacyEl.textContent = DATA.mcpServer.privacyNote;

    // Selector por IDE / Cliente MCP
    const ideConfigs = DATA.mcpServer.ideConfigs || [];
    let activeIdeId = ideConfigs.length ? ideConfigs[0].id : null;

    const renderIdeConfig = () => {
      const cfg = ideConfigs.find((c) => c.id === activeIdeId) || ideConfigs[0];
      if (!cfg) {
        if (mcpConfigPreEl) mcpConfigPreEl.textContent = DATA.mcpServer.configJson;
        return;
      }
      if (mcpIdeTabsEl) {
        mcpIdeTabsEl.innerHTML = ideConfigs
          .map(
            (c) =>
              '<button type="button" class="btn btn-sm' +
              (c.id === cfg.id ? ' active' : '') +
              '" data-ide-id="' +
              escapeHtml(c.id) +
              '" role="tab" aria-selected="' +
              (c.id === cfg.id ? 'true' : 'false') +
              '">' +
              escapeHtml(c.label) +
              '</button>'
          )
          .join('');
      }
      if (mcpIdeBadgeEl) mcpIdeBadgeEl.textContent = cfg.formatBadge;
      if (mcpIdeMetaEl) {
        mcpIdeMetaEl.innerHTML =
          '<strong>Archivo:</strong> <code>' +
          escapeHtml(cfg.filePath) +
          '</code> · ' +
          escapeHtml(cfg.note);
      }
      if (mcpConfigPreEl) mcpConfigPreEl.textContent = cfg.code;
    };

    if (mcpIdeTabsEl) {
      mcpIdeTabsEl.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-ide-id]');
        if (!btn) return;
        activeIdeId = btn.dataset.ideId;
        renderIdeConfig();
      });
    }
    renderIdeConfig();

    // Prompts listos para pegar en el chat de la IA
    if (mcpChatPromptsEl && Array.isArray(DATA.mcpServer.chatPrompts)) {
      mcpChatPromptsEl.innerHTML = DATA.mcpServer.chatPrompts
        .map(
          (cp) =>
            '<div class="mini-card">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">' +
            '<h4>' + escapeHtml(cp.title) + '</h4>' +
            '<span class="badge badge-muted">' + escapeHtml(cp.badge) + '</span>' +
            '</div>' +
            '<p style="margin-bottom:10px;">' + escapeHtml(cp.subtitle) + '</p>' +
            '<div class="code-box">' +
            '<button type="button" class="code-copy" data-copy-target="' + escapeHtml(cp.id) + '">Copiar prompt</button>' +
            '<pre id="' + escapeHtml(cp.id) + '" style="white-space:pre-wrap;">' + escapeHtml(cp.text) + '</pre>' +
            '</div>' +
            '</div>'
        )
        .join('');
    }
    if (mcpToolsGridEl) {
      mcpToolsGridEl.innerHTML = DATA.mcpServer.tools
        .map(
          (tool) =>
            '<div class="mini-card">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
            '<h4><code>' + escapeHtml(tool.name) + '</code></h4>' +
            '<span class="badge' + (tool.privacy.includes('0 bytes out') ? '' : ' badge-muted') + '">' +
            escapeHtml(tool.privacy) +
            '</span>' +
            '</div>' +
            '<p>' + escapeHtml(tool.summary) + '</p>' +
            '</div>'
        )
        .join('');
    }
    if (mcpPromptsListEl) {
      mcpPromptsListEl.innerHTML = DATA.mcpServer.prompts
        .map(
          (pr) =>
            '<li><code>' + escapeHtml(pr.name) + '</code> — ' + escapeHtml(pr.detail) + '</li>'
        )
        .join('');
    }
    if (mcpResourcesListEl) {
      mcpResourcesListEl.innerHTML = DATA.mcpServer.resources
        .map((res) => '<li><code>' + escapeHtml(res) + '</code></li>')
        .join('');
    }
  }

  let auditState = lsGet('audit_checks', {});

  const updateAuditProgress = () => {
    const allItems = DATA.auditChecklist.flatMap((g) => g.items);
    const total = allItems.length;
    const done = allItems.filter((it) => Boolean(auditState[it.id])).length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;

    if (auditSummaryEl) {
      auditSummaryEl.textContent = done + ' de ' + total + ' comprobaciones completadas (' + pct + ' %)';
    }
    if (auditProgFillEl) {
      auditProgFillEl.style.width = pct + '%';
    }
    if (auditProgBarEl) {
      auditProgBarEl.setAttribute('aria-valuenow', String(pct));
    }
  };

  const renderAuditChecklist = () => {
    if (!auditGroupsEl) return;
    auditGroupsEl.innerHTML = DATA.auditChecklist
      .map(
        (grp) =>
          '<div class="audit-group">' +
          '<h4>' + escapeHtml(grp.group) + '</h4>' +
          grp.items
            .map((it) => {
              const checked = Boolean(auditState[it.id]);
              return (
                '<label class="check-row' +
                (checked ? ' is-checked' : '') +
                '" data-check-id="' +
                escapeHtml(it.id) +
                '">' +
                '<input type="checkbox" data-audit-id="' +
                escapeHtml(it.id) +
                '"' +
                (checked ? ' checked' : '') +
                '>' +
                '<span>' +
                escapeHtml(it.text) +
                '<span class="check-meta">' +
                escapeHtml(it.meta) +
                '</span>' +
                '</span>' +
                '</label>'
              );
            })
            .join('') +
          '</div>'
      )
      .join('');
    updateAuditProgress();
  };

  if (auditGroupsEl) {
    auditGroupsEl.addEventListener('change', (e) => {
      const cb = e.target.closest('input[data-audit-id]');
      if (!cb) return;
      const id = cb.dataset.auditId;
      auditState[id] = cb.checked;
      lsSet('audit_checks', auditState);
      const row = cb.closest('.check-row');
      if (row) row.classList.toggle('is-checked', cb.checked);
      updateAuditProgress();
    });
  }

  const resetAllStorage = () => {
    auditState = {};
    try {
      Object.keys(localStorage).forEach((k) => {
        if (k.startsWith(LS_PFX)) localStorage.removeItem(k);
      });
    } catch {
      /* noop */
    }
    renderAuditChecklist();
    showToast('✓ Progreso reiniciado');
  };

  if (btnAuditReset) {
    btnAuditReset.addEventListener('click', resetAllStorage);
  }
  const globalResetBtn = document.getElementById('btn-reset-storage');
  if (globalResetBtn) {
    globalResetBtn.addEventListener('click', resetAllStorage);
  }

  if (btnAuditExport) {
    btnAuditExport.addEventListener('click', () => {
      const allItems = DATA.auditChecklist.flatMap((g) => g.items);
      const done = allItems.filter((it) => Boolean(auditState[it.id])).length;
      const lines = [
        '# Auditoría AI Discovery (SEO + AEO + GEO) — geo.fenix.ninja',
        '',
        '- Fecha: ' + new Date().toISOString().slice(0, 10),
        '- Progreso: ' + done + ' / ' + allItems.length + ' (' + Math.round((done / allItems.length) * 100) + ' %)',
        ''
      ];
      DATA.auditChecklist.forEach((grp) => {
        lines.push('## ' + grp.group);
        grp.items.forEach((it) => {
          lines.push('- [' + (auditState[it.id] ? 'x' : ' ') + '] ' + it.text + ' — `' + it.meta + '`');
        });
        lines.push('');
      });
      const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'auditoria-ai-discovery-geo.md';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('✓ Informe Markdown exportado');
    });
  }

  renderAuditChecklist();

  // Montaje del Tour de Audio Briefing (5 pestañas)
  if (window.GEO_AUDIO && window.GEO_AUDIO_DATA && window.GEO_AUDIO_DATA.tabs) {
    document.querySelectorAll('.geo-audio-slot[data-audio-tab]').forEach((slot) => {
      const tabId = slot.dataset.audioTab;
      const item = window.GEO_AUDIO_DATA.tabs[tabId];
      if (item) {
        window.GEO_AUDIO.mount(slot, item);
      }
    });
    if (typeof window.GEO_AUDIO.registerTabHandler === 'function') {
      window.GEO_AUDIO.registerTabHandler((tabId) => {
        activateTab(tabId, true, { fromTour: true, scrollTop: true });
      });
    }
  }

  // Inicialización de pestaña desde hash si aplica
  const initialHash = resolveTabId(window.location.hash.replace('#', ''));
  if (initialHash) {
    activateTab(initialHash, false);
  }
})();
