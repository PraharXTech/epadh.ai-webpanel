import { linkPath, screenPath } from '@/routes/screenPaths';

// Notification links and help answers name mobile screens; the web turns them into URLs.
describe('screenPath', () => {
  it('maps plain screens and the bottom tabs', () => {
    expect(screenPath('MockTests')).toBe('/mocks');
    expect(screenPath('StudyPlan')).toBe('/plan');
    expect(screenPath('PaymentHistory')).toBe('/membership/payments');
    expect(screenPath('MainTabs', { screen: 'Study Material' })).toBe(
      '/study-material',
    );
    expect(screenPath('MainTabs', { screen: 'Exams' })).toBe('/syllabus');
    expect(screenPath('MainTabs')).toBe('/');
    expect(screenPath('Profile')).toBe('/profile');
  });

  it('fills in ids and query values', () => {
    expect(screenPath('TopicDetail', { topicId: 't1' })).toBe('/topics/t1');
    expect(screenPath('OmrResult', { scanId: 's9' })).toBe('/omr/result/s9');
    expect(screenPath('Membership', { feature: 'weakTopics' })).toBe(
      '/membership?feature=weakTopics',
    );
    expect(screenPath('Membership')).toBe('/membership');
    expect(
      screenPath('AskAiChat', {
        topicId: 't1',
        topicName: 'Ratio & Proportion',
      }),
    ).toBe('/ask?topicId=t1&topicName=Ratio+%26+Proportion');
  });

  it('returns null when it cannot build a path', () => {
    expect(screenPath('TopicDetail')).toBeNull();
    expect(screenPath('SomethingNew')).toBeNull();
    expect(screenPath(null)).toBeNull();
  });

  it('linkPath prefers a web path from the server', () => {
    expect(linkPath({ path: '/pyq', name: 'MockTests' })).toBe('/pyq');
    expect(linkPath({ name: 'MockTests' })).toBe('/mocks');
    expect(linkPath(null)).toBeNull();
  });
});
