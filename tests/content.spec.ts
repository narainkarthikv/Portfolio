import { expect, test } from '@playwright/test';

test('resume content and requested skill levels render on the portfolio', async ({
  page,
}) => {
  await page.goto('/');

  await expect(page.getByText('ConnIT Labs', { exact: true })).toBeVisible();
  await expect(page.getByText('Vegas Consulting', { exact: true })).toBeVisible();
  await expect(page.getByText('Bannari Amman Institute of Technology')).toBeAttached();
  await expect(page.locator('time[datetime="2025-10-01"]')).toHaveText('Oct 25');
  await expect(page.locator('time[datetime="2025-09-30"]')).toHaveText('Sep 25');
  await expect(page.getByText('Now', { exact: true })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Beginner-level skills' }).locator('strong')).toHaveText('7');
  await expect(page.getByRole('region', { name: 'Intermediate-level skills' }).locator('strong')).toHaveText('18');
  await expect(
    page.getByText(
      'Shipped full-stack application features with TypeScript, React, and PostgreSQL, accelerating delivery through Claude MCP workflows, GitHub Actions CI/CD pipelines on GCP, and CRM automation.'
    )
  ).toBeAttached();
  await expect(
    page.getByText(
      'Shipped app features using TypeScript, React, and PostgreSQL with AI workflows, improving delivery by 25%.'
    )
  ).toBeAttached();
  await expect(
    page.getByText(
      'Automated Bigin CRM email-to-enquiry parsing, converting customer leads and cutting manual work by 80%.'
    )
  ).toBeAttached();

  const expectedSkills = [
    'TypeScript, Intermediate level',
    'MongoDB, Beginner level',
    'Confluence, Beginner level',
    'GitHub Copilot, Beginner level',
    'MUI, Intermediate level',
    'PostgreSQL, Intermediate level',
    'Bootstrap, Beginner level',
  ];

  for (const label of expectedSkills) {
    await expect(page.locator(`[aria-label="${label}"]`)).toHaveCount(1);
  }

  const projects = page.locator('.project-card');
  await expect(projects).toHaveCount(5);
  await expect(projects.filter({ hasText: 'Nmoji' })).toContainText(
    /fast emoji search and picker that runs locally/i
  );
  await expect(projects.filter({ hasText: 'Ownlyst' })).toContainText(
    /private notes workspace that runs in your browser/i
  );
  await expect(projects.filter({ hasText: 'Markdown Shop' })).toContainText(
    'JavaScript'
  );
});

test('SEO metadata and structured data remain present and parseable', async ({
  page,
}) => {
  await page.goto('/');

  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    /AI-augmented software engineer/i
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    /^https:\/\//
  );
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    'content',
    /Narainkarthik/i
  );
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    'content',
    'index,follow'
  );
  await expect(page.locator('link[rel="describedby"]')).toHaveAttribute(
    'href',
    '/llms.txt'
  );

  const llmsResponse = await page.request.get('/llms.txt');
  expect(llmsResponse.ok()).toBe(true);
  const llmsText = await llmsResponse.text();
  expect(llmsText.startsWith('# Narain Karthik')).toBe(true);
  expect(llmsText).toContain(
    'Narain turns product requirements and operational needs into reliable software.'
  );
  expect(llmsText).toContain(
    '[Portfolio Blog](https://narainkarthikv.com/blog)'
  );

  const schemaTypes = await page.locator('script[type="application/ld+json"]').evaluateAll((scripts) =>
    scripts.flatMap((script) => {
      const value = JSON.parse(script.textContent ?? '{}');
      const graph = value['@graph'] ?? [value];
      return graph.flatMap((entry: { ['@type']?: string | string[] }) =>
        Array.isArray(entry['@type']) ? entry['@type'] : [entry['@type']]
      );
    })
  );

  expect(schemaTypes).toContain('Person');
  expect(schemaTypes).toContain('WebSite');
});
