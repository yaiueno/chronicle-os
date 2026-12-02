import type { Language, WindowId } from '../types/world';

export interface UIStrings {
  appName: string;
  tagline: string;
  turnLabel: string;
  demoBadge: string;
  byokBadge: string;
  layoutTileShort: string;
  layoutFloatShort: string;
  exportPngTitle: string;
  themeDaylight: string;
  themeNight: string;
  mapFocusExpand: string;
  mapFocusRestore: string;
  windows: Record<WindowId, string>;
  command: {
    activeBrief: string;
    historyTab: string;
    inputPlaceholder: string;
    executeTurn: string;
    runningTurn: string;
    runningStages: [string, string, string];
    suggestedHeading: string;
    playerOrder: string;
    rollbackBtn: string;
    noSnapshots: string;
    turnBadge: string;
    objectiveDue: string;
    objectiveVictory: string;
    objectiveDefeat: string;
    exportPngBtn: string;
    criticalAlertPrefix: string;
  };
  map: {
    inspectorTitle: string;
    selectHint: string;
    stability: string;
    controller: string;
    connections: string;
    statusNote: string;
    updatedBadge: string;
    modePolitical: string;
    modeTension: string;
    immediateDesk: string;
    resourcesLabel: string;
    defenseLabel: string;
    actionInvade: string;
    actionDefend: string;
    actionDiplomacy: string;
    actionCovert: string;
    actionComms: string;
    orderPlaceholder: string;
    executeInState: string;
  };
  press: {
    latestEdition: string;
    breaking: string;
    major: string;
    minor: string;
    allTab: string;
  };
  pulse: {
    allFilter: string;
    support: string;
    critical: string;
    alarmed: string;
    neutral: string;
    likeAction: string;
  };
  comms: {
    roster: string;
    trust: string;
    placeholder: string;
    send: string;
    sending: string;
    noSelection: string;
  };
  metrics: {
    indicatorsHeading: string;
    factionsHeading: string;
    relation: string;
    power: string;
    range: string;
    initialValue: string;
    domesticFactionsHeading: string;
    sealanesHeading: string;
    projectsHeading: string;
    stressHeading: string;
    loyaltyLabel: string;
    monthsRemainingUnit: string;
    completedLabel: string;
    activeLane: string;
    blockedLane: string;
    coupRiskLabels: {
      none: string;
      warning: string;
      critical: string;
    };
  };
  studio: {
    presetsHeading: string;
    loadPreset: string;
    savedHeading: string;
    currentBadge: string;
    loadSave: string;
    deleteSave: string;
    packHeading: string;
    exportBtn: string;
    importBtn: string;
    createHeading: string;
    worldTitleLabel: string;
    premiseLabel: string;
    eraLabel: string;
    createCustomBtn: string;
    generateAiBtn: string;
    generatingAi: string;
    setupByokBtn: string;
    demoNoteForAi: string;
  };
  settings: {
    providerHeading: string;
    providerDemo: string;
    providerDemoDesc: string;
    providerOpenAI: string;
    providerOpenAIDesc: string;
    providerGemini: string;
    providerGeminiDesc: string;
    providerOllama: string;
    providerOllamaDesc: string;
    baseUrlLabel: string;
    apiKeyLabel: string;
    apiKeyNote: string;
    modelLabel: string;
    outputLangLabel: string;
    temperatureLabel: string;
    saveBtn: string;
    savedToast: string;
    testBtn: string;
    testing: string;
    getKeyLabel: string;
  };
  notices: {
    langWorldKeep: string;
  };
  errors: {
    emptyCommand: string;
    actionFailedPrefix: string;
  };
}

export const UI_STRINGS: Record<Language, UIStrings> = {
  ja: {
    appName: 'ChronicleOS',
    tagline: 'BYOK Living-World Simulation OS',
    turnLabel: 'ターン',
    demoBadge: 'Demo (キー不要)',
    byokBadge: 'BYOK接続中',
    layoutTileShort: 'タイル',
    layoutFloatShort: '自由',
    exportPngTitle: '戦況レポートPNGを保存',
    themeDaylight: 'デイライト',
    themeNight: 'ナイトOps',
    mapFocusExpand: '地図拡大',
    mapFocusRestore: '4画面復帰',
    windows: {
      command: '指令デスク',
      map: '戦況・地域図',
      press: '世界紙面',
      pulse: '世論フィード',
      comms: '人物ホットライン',
      metrics: '指標・勢力分析',
      studio: 'ワールド管理',
      settings: 'LLM / BYOK設定',
    },
    command: {
      activeBrief: '最新ブリーフィング',
      historyTab: '履歴・ロールバック',
      inputPlaceholder: '次の指令・政策・外交アクションを入力（Ctrl+Enterで実行）',
      executeTurn: 'ターンを実行',
      runningTurn: 'シミュレーション計算中...',
      runningStages: [
        '指令を解析・送信中...',
        '情勢・外交反応を演算中...',
        '地図・紙面・世論を更新中...',
      ],
      suggestedHeading: '推奨アクション案',
      playerOrder: '発令した指令',
      rollbackBtn: 'このターンへ巻き戻す',
      noSnapshots: 'まだ過去のターン履歴がありません。指令を実行すると分岐用の巻き戻しポイントが保存されます。',
      turnBadge: 'Turn',
      objectiveDue: '目標',
      objectiveVictory: '目標達成',
      objectiveDefeat: '危機悪化',
      exportPngBtn: 'レポートPNG',
      criticalAlertPrefix: '危機警戒',
    },
    map: {
      inspectorTitle: '拠点インスペクタ',
      selectHint: '地図上の州（ステート）をクリックすると、統治勢力・防衛・戦略資源と即時指令ドロワーが開きます。',
      stability: '地域安定度',
      controller: '支配・管轄',
      connections: '接続ルート',
      statusNote: '現地状況',
      updatedBadge: '今ターン変動',
      modePolitical: '勢力図',
      modeTension: '防衛・資源',
      immediateDesk: '州即時指令',
      resourcesLabel: '主要資源・産業',
      defenseLabel: '防衛態勢',
      actionInvade: '侵攻・進駐',
      actionDefend: '防備・増強',
      actionDiplomacy: '外交接触',
      actionCovert: '諜報・工作',
      actionComms: '関係要人',
      orderPlaceholder: '対象ステートへの具体的指令を入力...',
      executeInState: 'この州へ発令',
    },
    press: {
      latestEdition: '最新号・配信一覧',
      breaking: '緊急速報',
      major: '一面',
      minor: '短信',
      allTab: '全記事',
    },
    pulse: {
      allFilter: 'すべて',
      support: '支持・歓迎',
      critical: '批判・懸念',
      alarmed: '警戒・動揺',
      neutral: '中立分析',
      likeAction: '注目',
    },
    comms: {
      roster: '要人・連絡網',
      trust: '信頼度',
      placeholder: '相手への電文を入力（状況を踏まえて返信します）',
      send: '電文を送信',
      sending: '受信中...',
      noSelection: '左のリストから対話する人物を選択してください。',
    },
    metrics: {
      indicatorsHeading: '主要指標の推移',
      factionsHeading: '勢力バランスと姿勢',
      relation: '友好度',
      power: '影響力',
      range: '基準範囲',
      initialValue: '初期値',
      domesticFactionsHeading: '国内派閥・統治忠誠度',
      sealanesHeading: '海上補給路・シーレーン',
      projectsHeading: '進行中の国家事業・建艦計画',
      stressHeading: '危機蓄積アンカー',
      loyaltyLabel: '忠誠度',
      monthsRemainingUnit: 'ヶ月残',
      completedLabel: '完了',
      activeLane: '通航確保',
      blockedLane: '封鎖・途絶',
      coupRiskLabels: {
        none: '安定',
        warning: '警戒',
        critical: '決起危機',
      },
    },
    studio: {
      presetsHeading: '収録シナリオ（即プレイ可能）',
      loadPreset: 'この世界を開始',
      savedHeading: 'ブラウザ保存済みワールド（IndexedDB）',
      currentBadge: '稼働中',
      loadSave: '開く',
      deleteSave: '削除',
      packHeading: 'World Pack v1（.chronicle.json 配布・読込）',
      exportBtn: '現在の世界を書き出す',
      importBtn: 'JSONパックを読み込む',
      createHeading: 'カスタムワールド作成',
      worldTitleLabel: 'ワールド名 / テーマ',
      premiseLabel: '初期状況・世界観の前提',
      eraLabel: '時代・ジャンル（例: 2032年・海洋エネルギー危機）',
      createCustomBtn: 'カスタムワールド作成',
      generateAiBtn: 'AIで世界パックを自動生成',
      generatingAi: 'AIが地図・勢力・人物を生成中...',
      setupByokBtn: 'BYOK設定を開いてAI生成を有効化',
      demoNoteForAi: '現在はDemoモードです。OpenRouter（無料枠あり）やGemini APIキーを設定すると、プロンプトから固有の世界を丸ごと自動生成できます。',
    },
    settings: {
      providerHeading: '推論エンジン（BYOK / ローカルLLM）',
      providerDemo: 'ローカル Demo エンジン',
      providerDemoDesc: 'APIキー不要。ストーリービート連動の疑似世界を即座に体験できます。',
      providerOpenAI: 'OpenAI互換 / OpenRouter / DeepSeek',
      providerOpenAIDesc: 'OpenRouter（無料モデルあり）・OpenAI・DeepSeek・Groq等へ直接通信。',
      providerGemini: 'Google Gemini API',
      providerGeminiDesc: 'Google AI Studio の無料枠から使える Gemini 2.5 Flash / Pro へ直接通信。',
      providerOllama: 'ローカル Ollama',
      providerOllamaDesc: '手元PCのOllamaへ完全ローカル通信（要 OLLAMA_ORIGINS="*"）。',
      baseUrlLabel: 'Base URL',
      apiKeyLabel: 'APIキー（ブラウザのlocalStorageにのみ保存）',
      apiKeyNote: 'APIキーは外部サーバーへ送信されず、あなたのブラウザから選択したプロバイダーへ直接送られます。',
      modelLabel: 'モデル名',
      outputLangLabel: 'シミュレーション出力言語',
      temperatureLabel: '創造性 (Temperature)',
      saveBtn: '設定を保存',
      savedToast: 'LLM設定を保存しました',
      testBtn: '接続テストを実行',
      testing: 'テスト中...',
      getKeyLabel: 'APIキー取得・公式ガイド',
    },
    notices: {
      langWorldKeep: 'UI言語と次ターン以降の出力言語を切り替えました（進行中ワールドの過去本文は開始時言語のまま保持されます。英語/日本語で最初から始める場合はワールド管理から再起動してください）。',
    },
    errors: {
      emptyCommand: '実行する指令内容を入力してください。',
      actionFailedPrefix: '実行に失敗しました: ',
    },
  },
  en: {
    appName: 'ChronicleOS',
    tagline: 'BYOK Living-World Simulation OS',
    turnLabel: 'Turn',
    demoBadge: 'Demo (No Key)',
    byokBadge: 'BYOK Live',
    layoutTileShort: 'Tile',
    layoutFloatShort: 'Free',
    exportPngTitle: 'Export Situation Report PNG',
    themeDaylight: 'Daylight',
    themeNight: 'Night Ops',
    mapFocusExpand: 'Expand Map',
    mapFocusRestore: '4-Pane View',
    windows: {
      command: 'Command Desk',
      map: 'Cartography',
      press: 'World Press',
      pulse: 'Pulse Feed',
      comms: 'Comms Desk',
      metrics: 'Metrics & Factions',
      studio: 'World Studio',
      settings: 'LLM / BYOK',
    },
    command: {
      activeBrief: 'Briefing',
      historyTab: 'Timeline',
      inputPlaceholder: 'Issue next executive command or diplomatic move (Ctrl+Enter to run)',
      executeTurn: 'Advance Turn',
      runningTurn: 'Simulating turn...',
      runningStages: [
        'Parsing directive...',
        'Simulating state reactions...',
        'Updating map & press...',
      ],
      suggestedHeading: 'Suggested Directives',
      playerOrder: 'Directive Issued',
      rollbackBtn: 'Restore this turn',
      noSnapshots: 'No prior turn snapshots yet. Run a turn to create branching rollback checkpoints.',
      turnBadge: 'Turn',
      objectiveDue: 'Objective',
      objectiveVictory: 'Victory',
      objectiveDefeat: 'Crisis Critical',
      exportPngBtn: 'Report PNG',
      criticalAlertPrefix: 'Crisis Alert',
    },
    map: {
      inspectorTitle: 'Sector Inspector',
      selectHint: 'Click any province or node on the map to inspect governance, defenses, and issue immediate orders.',
      stability: 'Stability',
      controller: 'Controller',
      connections: 'Linked Corridors',
      statusNote: 'Field Status',
      updatedBadge: 'Updated',
      modePolitical: 'Political',
      modeTension: 'Defense & Supply',
      immediateDesk: 'Immediate State Orders',
      resourcesLabel: 'Resources & Industry',
      defenseLabel: 'Defense',
      actionInvade: 'Invade / Occupy',
      actionDefend: 'Fortify',
      actionDiplomacy: 'Diplomacy',
      actionCovert: 'Covert Ops',
      actionComms: 'Envoys',
      orderPlaceholder: 'Draft directive for selected province...',
      executeInState: 'Execute in State',
    },
    press: {
      latestEdition: 'Edition Wire',
      breaking: 'Breaking',
      major: 'Lead',
      minor: 'Brief',
      allTab: 'All Wires',
    },
    pulse: {
      allFilter: 'All',
      support: 'Support',
      critical: 'Critical',
      alarmed: 'Alarmed',
      neutral: 'Neutral',
      likeAction: 'Boost',
    },
    comms: {
      roster: 'Key Envoys',
      trust: 'Trust',
      placeholder: 'Draft a dispatch in-world...',
      send: 'Send Dispatch',
      sending: 'Awaiting reply...',
      noSelection: 'Select a contact on the left to open a secure channel.',
    },
    metrics: {
      indicatorsHeading: 'Core Indicators',
      factionsHeading: 'Faction Balance & Stance',
      relation: 'Relation',
      power: 'Power',
      range: 'Bounds',
      initialValue: 'Initial',
      domesticFactionsHeading: 'Domestic Factions & Coup Risk',
      sealanesHeading: 'Maritime Chokepoints & Sealanes',
      projectsHeading: 'National & Naval Projects',
      stressHeading: 'Accumulating Stress Anchors',
      loyaltyLabel: 'Loyalty',
      monthsRemainingUnit: 'mo left',
      completedLabel: 'Completed',
      activeLane: 'Open',
      blockedLane: 'Blocked',
      coupRiskLabels: {
        none: 'Stable',
        warning: 'Restless',
        critical: 'Coup Risk',
      },
    },
    studio: {
      presetsHeading: 'Built-in Scenarios',
      loadPreset: 'Launch World',
      savedHeading: 'Saved Worlds (IndexedDB)',
      currentBadge: 'Active',
      loadSave: 'Open',
      deleteSave: 'Delete',
      packHeading: 'World Pack v1 (.chronicle.json)',
      exportBtn: 'Export World Pack',
      importBtn: 'Import JSON Pack',
      createHeading: 'Create Custom World',
      worldTitleLabel: 'World Title / Theme',
      premiseLabel: 'Opening Situation & Premise',
      eraLabel: 'Era / Genre (e.g. 2032 Pelagic Energy Crisis)',
      createCustomBtn: 'Create Custom World',
      generateAiBtn: 'Generate World with AI',
      generatingAi: 'Synthesizing map, factions & cast...',
      setupByokBtn: 'Configure BYOK to Unlock AI Gen',
      demoNoteForAi: 'Currently in Demo mode. Add a free-tier OpenRouter or Gemini key in Settings to synthesize fully custom worlds with AI.',
    },
    settings: {
      providerHeading: 'Inference Provider (BYOK / Local LLM)',
      providerDemo: 'Local Demo Engine',
      providerDemoDesc: 'Zero setup, no API key required. Story-beat simulation running locally.',
      providerOpenAI: 'OpenAI-Compatible / OpenRouter / DeepSeek',
      providerOpenAIDesc: 'Direct call to OpenRouter (free models available), OpenAI, Groq, or DeepSeek.',
      providerGemini: 'Google Gemini API',
      providerGeminiDesc: 'Direct REST call to Gemini 2.5 Flash / Pro (free tier via AI Studio).',
      providerOllama: 'Local Ollama',
      providerOllamaDesc: 'Direct call to local Ollama instance (requires OLLAMA_ORIGINS="*").',
      baseUrlLabel: 'Base URL',
      apiKeyLabel: 'API Key (stored locally in your browser only)',
      apiKeyNote: 'Your key never touches any ChronicleOS server; requests go directly from your browser.',
      modelLabel: 'Model ID',
      outputLangLabel: 'Simulation Output Language',
      temperatureLabel: 'Temperature',
      saveBtn: 'Save Settings',
      savedToast: 'Settings saved',
      testBtn: 'Test Connection',
      testing: 'Testing...',
      getKeyLabel: 'Get API Key / Setup Guide',
    },
    notices: {
      langWorldKeep: 'UI and future turn output switched. Existing text in this ongoing world stays in its original language—launch a preset from World Studio to start fresh in the new language.',
    },
    errors: {
      emptyCommand: 'Enter a directive before advancing the turn.',
      actionFailedPrefix: 'Simulation error: ',
    },
  },
};
