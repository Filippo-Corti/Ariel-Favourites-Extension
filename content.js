// content.js — injects custom courses into the Ariel favorites list

function injectCourses(courses) {
  // Find the favorites list: the .well.well-sm containing a ul.list-unstyled
  const wells = document.querySelectorAll('div.well.well-sm');
  let targetList = null;

  for (const well of wells) {
    const ul = well.querySelector('ul.list-unstyled');
    if (ul) {
      targetList = ul;
      break;
    }
  }

  if (!targetList) {
    console.log('[Ariel Course Links] Could not find the favorites list.');
    return;
  }

  // Remove previously injected items to avoid duplicates on re-runs
  targetList.querySelectorAll('li[data-custom-course]').forEach(el => el.remove());

  // First element is just a separation line
  const li = document.createElement('li');
  li.style = 'width: 100%';
  li.innerHTML =  `
      <div style="width: 90%; height: 1px; margin: 8px auto; background-color: #337ab7; display: block">
      </div>
    `;
  targetList.appendChild(li);

  courses.forEach(course => {
    const li = document.createElement('li');
    li.setAttribute('data-custom-course', 'true');

    // Use the native Ariel background class (background0–background9).
    // "color" in the config should be a number 0–9.
    const bgClass = `background${course.color ?? 0}`;

    li.innerHTML = `
      <div>
        <span class="circle favorite-colors ${bgClass}">
          <em class="fa fa-thumb-tack"></em>
        </span>
      </div>
      <div>
        <a href="${course.url}" target="_blank">${course.name}</a>
      </div>
    `;

    targetList.appendChild(li);
  });

  console.log(`[Ariel Course Links] Injected ${courses.length} custom course(s).`);
}

// Load courses from chrome.storage.local (set via popup)
chrome.storage.local.get(['customCourses'], (result) => {
  const courses = result.customCourses;
  if (Array.isArray(courses) && courses.length > 0) {
    injectCourses(courses);
  } else {
    console.info('[Ariel Course Links] No custom courses configured yet. Open the extension popup to add some.');
  }
});
