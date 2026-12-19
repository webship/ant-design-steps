import React from 'react';
import { Card, Typography } from 'antd';

export function ProfilePage() {
  return <Card title="Your profile"><Typography.Paragraph>Your name and your picture.</Typography.Paragraph></Card>;
}

export function SecurityPage() {
  return <Card title="Sign-in and security"><Typography.Paragraph>Your password and your sessions.</Typography.Paragraph></Card>;
}

export function HelpPage({ topic }) {
  return <Card title={topic}><Typography.Paragraph>{topic} of the demo.</Typography.Paragraph></Card>;
}
