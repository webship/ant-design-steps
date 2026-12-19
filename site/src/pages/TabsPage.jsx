import React, { useState } from 'react';
import { Card, Tabs } from 'antd';

// Tabs: a plain set (one disabled), and a set of cards that can be added and closed.
export default function TabsPage() {
  const [cards, setCards] = useState([
    { key: 'one', label: 'Draft 1', children: 'The first draft.' },
    { key: 'two', label: 'Draft 2', children: 'The second draft.' },
  ]);
  const [active, setActive] = useState('one');
  const [count, setCount] = useState(3);

  const onEdit = (target, action) => {
    if (action === 'add') {
      const key = `new-${count}`;
      setCards((old) => [...old, { key, label: `Draft ${count}`, children: `Draft ${count} is empty.` }]);
      setActive(key);
      setCount(count + 1);
    } else {
      const left = cards.filter((c) => c.key !== target);
      setCards(left);
      if (active === target && left.length) setActive(left[left.length - 1].key);
    }
  };

  return (
    <>
      <Card title="Settings of the project" style={{ marginBottom: 24 }}>
        <Tabs defaultActiveKey="general" items={[
          { key: 'general', label: 'General', children: 'The name and the description of the project.' },
          { key: 'billing', label: 'Billing', children: 'The plan is free. No card is on file.' },
          { key: 'members', label: 'Members', children: 'Three people work on this project.' },
          { key: 'archive', label: 'Archive', disabled: true, children: 'Nothing is archived.' },
        ]} />
      </Card>
      <Card title="Drafts">
        <Tabs type="editable-card" activeKey={active} onChange={setActive} onEdit={onEdit} items={cards} addIcon={<span aria-hidden="true">+</span>} />
      </Card>
    </>
  );
}
