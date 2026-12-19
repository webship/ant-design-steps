import React from 'react';
import { App, Button, Card, Space } from 'antd';

// Messages (short, at the top, gone after a few seconds) and notices (in the corner, with a title and a
// description, some kept until closed).
export default function FeedbackPage() {
  const { message, notification } = App.useApp();

  const saveSlowly = () => {
    const key = 'saving';
    message.open({ key, type: 'loading', content: 'Saving the report', duration: 0 });
    setTimeout(() => message.open({ key, type: 'success', content: 'Report saved', duration: 3 }), 4000);
  };

  return (
    <Card title="Messages and notices">
      <Space wrap>
        <Button onClick={() => message.success('Changes saved')}>Show a success message</Button>
        <Button onClick={() => message.error('The server did not answer')}>Show an error message</Button>
        <Button onClick={() => message.warning('Your trial ends soon', 10)}>Show a warning message</Button>
        <Button onClick={saveSlowly}>Save the report</Button>
        <Button onClick={() => notification.info({ title: 'New comment', description: 'Ada commented on your post.', duration: 4.5 })}>Show a notice</Button>
        <Button onClick={() => notification.error({ title: 'Backup failed', description: 'The disk is full.', duration: 0 })}>Show a notice that stays</Button>
        <Button onClick={() => {
          const key = 'invite';
          notification.open({
            key,
            title: 'Invitation',
            description: 'Ben invited you to the project.',
            duration: 0,
            actions: <Button type="primary" size="small" onClick={() => { notification.destroy(key); message.success('Invitation accepted'); }}>Accept</Button>,
          });
        }}>Show a notice with a button</Button>
      </Space>
    </Card>
  );
}
