import React from 'react';
import { App, Button, Card, Cascader, Checkbox, DatePicker, Form, Input, InputNumber, Select, Space } from 'antd';
import { COUNTRIES, PLACES } from '../data.js';

// A sign-up form with the validation rules most forms have: required fields, a minimum length, an email
// address, a number range, two passwords that must match, an accepted agreement. Nothing is sent: a valid
// form shows a success message with the user name.
export default function SignUpPage() {
  const { message } = App.useApp();
  const [form] = Form.useForm();

  const onFinish = (values) => {
    message.success(`Registered as ${values.username}`);
  };

  return (
    <Card title="Create an account" style={{ maxWidth: 640 }}>
      <Form form={form} name="sign-up" layout="vertical" onFinish={onFinish} aria-label="Create an account" scrollToFirstError>
        <Form.Item label="User name" name="username" extra="Three letters or more." rules={[
          { required: true, message: 'Please enter a user name.' },
          { min: 3, message: 'The user name needs at least 3 characters.' },
        ]}>
          <Input autoComplete="off" />
        </Form.Item>
        <Form.Item label="Email" name="email" rules={[
          { required: true, message: 'Please enter an email address.' },
          { type: 'email', message: 'This is not a valid email address.' },
        ]}>
          <Input autoComplete="off" />
        </Form.Item>
        <Form.Item label="Age" name="age" rules={[{ type: 'number', min: 18, max: 120, message: 'The age must be between 18 and 120.' }]}>
          <InputNumber style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item label="Password" name="password" hasFeedback rules={[
          { required: true, message: 'Please enter a password.' },
          { min: 8, message: 'The password needs at least 8 characters.' },
        ]}>
          <Input.Password autoComplete="new-password" />
        </Form.Item>
        <Form.Item label="Confirm password" name="confirm" dependencies={['password']} hasFeedback rules={[
          { required: true, message: 'Please confirm the password.' },
          ({ getFieldValue }) => ({
            validator(_, value) {
              if (!value || getFieldValue('password') === value) return Promise.resolve();
              return Promise.reject(new Error('The two passwords do not match.'));
            },
          }),
        ]}>
          <Input.Password autoComplete="new-password" />
        </Form.Item>
        <Form.Item label="Country" name="country" rules={[{ required: true, message: 'Please choose a country.' }]}>
          <Select placeholder="Choose a country" options={COUNTRIES} showSearch={{ optionFilterProp: 'label' }} />
        </Form.Item>
        <Form.Item label="Place of residence" name="residence">
          <Cascader options={PLACES} placeholder="Choose a place" />
        </Form.Item>
        <Form.Item label="Birthday" name="birthday" rules={[{ required: true, message: 'Please choose a date.' }]}>
          <DatePicker style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item label="Website" name="website" rules={[{ type: 'url', warningOnly: true, message: 'This does not look like a web address.' }]}>
          <Input autoComplete="off" />
        </Form.Item>
        <Form.Item name="agreement" valuePropName="checked" rules={[{
          validator: (_, value) => (value ? Promise.resolve() : Promise.reject(new Error('Please accept the terms.'))),
        }]}>
          <Checkbox>I accept the terms</Checkbox>
        </Form.Item>
        <Form.Item>
          <Space>
            <Button type="primary" htmlType="submit">Register</Button>
            <Button htmlType="button" onClick={() => form.resetFields()}>Reset</Button>
          </Space>
        </Form.Item>
      </Form>
    </Card>
  );
}
