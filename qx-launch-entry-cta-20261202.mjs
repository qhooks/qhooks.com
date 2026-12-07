const quickForm = document.querySelector('#qq-quick');
const startLink = document.querySelector('.cr5-start');

if (quickForm && startLink) {
  const syncVisibility = () => {
    startLink.hidden = quickForm.hidden;
  };

  new MutationObserver(syncVisibility).observe(quickForm, {
    attributes: true,
    attributeFilter: ['hidden'],
  });

  syncVisibility();
}
