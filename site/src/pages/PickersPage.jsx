import React, { useState } from 'react';
import { Card, Cascader, DatePicker, Descriptions, Form, Select, TimePicker } from 'antd';
import { FRUITS, PLACES, TAGS } from '../data.js';

// The pickers: a select with a search, a select of several values (tags), a cascading select, a date, a
// range of dates and a time. The summary under them repeats what is chosen, as an app would.
export default function PickersPage() {
  const [chosen, setChosen] = useState({});
  const set = (name) => (value, extra) => setChosen((old) => ({ ...old, [name]: extra === undefined ? value : extra }));
  const show = (value) => (value === undefined || value === null || value === '' || (Array.isArray(value) && !value.length) ? '(none)' : Array.isArray(value) ? value.join(', ') : String(value));

  return (
    <Card title="Order details" style={{ maxWidth: 720 }}>
      <Form layout="vertical" name="order">
        <Form.Item label="Fruit" name="fruit">
          <Select placeholder="Choose a fruit" options={FRUITS} allowClear showSearch={{ optionFilterProp: 'label' }}
            onChange={(v, o) => set('fruit')(v, o ? o.label : undefined)} />
        </Form.Item>
        <Form.Item label="Teams" name="teams">
          <Select mode="multiple" placeholder="Choose teams" options={TAGS} allowClear
            onChange={(v, o) => set('teams')(v, (o || []).map((x) => x.label))} />
        </Form.Item>
        <Form.Item label="Delivery address" name="address">
          <Cascader options={PLACES} placeholder="Choose an address" allowClear
            onChange={(v, o) => set('address')(v, (o || []).map((x) => x.label).join(' / '))} />
        </Form.Item>
        <Form.Item label="Delivery date" name="date">
          <DatePicker style={{ width: '100%' }} onChange={(d, text) => set('date')(text)} />
        </Form.Item>
        <Form.Item label="Trip dates" name="trip">
          <DatePicker.RangePicker style={{ width: '100%' }} onChange={(d, text) => set('trip')(text && text[0] ? `${text[0]} to ${text[1]}` : '')} />
        </Form.Item>
        <Form.Item label="Meeting time" name="time">
          <TimePicker format="HH:mm" style={{ width: '100%' }} onChange={(d, text) => set('time')(text)} />
        </Form.Item>
      </Form>
      <Descriptions title="Summary" column={1} bordered size="small" items={[
        { key: 'fruit', label: 'Fruit', children: show(chosen.fruit) },
        { key: 'teams', label: 'Teams', children: show(chosen.teams) },
        { key: 'address', label: 'Delivery address', children: show(chosen.address) },
        { key: 'date', label: 'Delivery date', children: show(chosen.date) },
        { key: 'trip', label: 'Trip dates', children: show(chosen.trip) },
        { key: 'time', label: 'Meeting time', children: show(chosen.time) },
      ]} />
    </Card>
  );
}
