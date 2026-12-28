(function (global) {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const ns = global.LecturePortal || global.UNUHA;
    const {
      APP_CONFIG,
      Core,
      Data,
      Examples,
      Repo,
      SlideRegistry,
      SearchToolbar,
      PresentationTimer,
      KeywordsView,
      ZoomView,
      ArchitectureView,
      MediaView,
      PollView,
      QaView,
      ResearchToolsView,
      DeckController,
      PortalController
    } = ns;

    const adapter = Repo.createDataAdapter(APP_CONFIG);
    const timer = PresentationTimer
      ? new PresentationTimer({
          slides: Data.SLIDES,
          deckSlotEl: document.getElementById('deckTimerSlot'),
          portalSlotEl: document.getElementById('portalTimerSlot')
        })
      : null;
    const deckController = new DeckController({
      config: APP_CONFIG,
      core: Core,
      data: Data,
      examples: Examples,
      adapter,
      timer,
      zoomView: ZoomView,
      slideRegistry: SlideRegistry && SlideRegistry.defaultRegistry
    });
    const portalController = new PortalController({
      config: APP_CONFIG,
      core: Core,
      data: Data,
      examples: Examples,
      adapter,
      deckController,
      views: { pollView: PollView, qaView: QaView, researchView: ResearchToolsView, keywordsView: KeywordsView, architectureView: ArchitectureView, mediaView: MediaView, SearchToolbar }
    });

    ns.runtime = { adapter, deckController, portalController };
  });
})(window);
