import { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Switch,
  message,
  Space,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Tag,
  Popconfirm,
} from 'antd';
import { EditOutlined, PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { getDishes, getCategories, updateDish, createDish, toggleDishStatus, deleteDish, Dish, Category } from '@/services/api';

export default function AdminDishesPage() {
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDish, setEditingDish] = useState<Dish | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [dishesData, categoriesData] = await Promise.all([getDishes(), getCategories()]);
      setDishes(dishesData);
      setCategories(categoriesData);
    } catch (error) {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (id: number) => {
    try {
      await toggleDishStatus(id);
      message.success('状态已更新');
      loadData();
    } catch (error) {
      message.error('更新失败');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteDish(id);
      message.success('删除成功');
      loadData();
    } catch (error) {
      message.error('删除失败');
    }
  };

  const handleAdd = () => {
    setEditingDish(null);
    form.resetFields();
    setModalOpen(true);
  };

  const handleEdit = (dish: Dish) => {
    setEditingDish(dish);
    form.setFieldsValue(dish);
    setModalOpen(true);
  };

  const handleSave = async (values: Partial<Dish>) => {
    try {
      if (editingDish) {
        await updateDish(editingDish.id, values);
        message.success('保存成功');
      } else {
        await createDish({ ...values, isActive: true });
        message.success('新增成功');
      }
      setModalOpen(false);
      loadData();
    } catch (error) {
      message.error(editingDish ? '保存失败' : '新增失败');
    }
  };

  const columns = [
    {
      title: '图片',
      dataIndex: 'image',
      key: 'image',
      width: 100,
      render: (image: string) => (
        <img src={image} alt='' className='w-14 h-14 rounded object-cover' />
      ),
    },
    {
      title: '菜品名称',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record: Dish) => (
        <span className={record.isActive ? '' : 'text-gray-400'}>{name}</span>
      ),
    },
    {
      title: '分类',
      dataIndex: 'categoryId',
      key: 'categoryId',
      render: (id: number) => categories.find((c) => c.id === id)?.name || '-',
    },
    {
      title: '价格',
      dataIndex: 'price',
      key: 'price',
      render: (price: number) => <span className='text-red-500 font-semibold'>¥{price}</span>,
    },
    {
      title: '库存',
      dataIndex: 'stock',
      key: 'stock',
      render: (stock: number) => stock <= 10 ? <Tag color='red'>{stock}</Tag> : stock,
    },
    {
      title: '月销量',
      dataIndex: 'monthlySales',
      key: 'monthlySales',
    },
    {
      title: '状态',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (active: boolean, record: Dish) => (
        <Switch checked={active} onChange={() => handleToggleStatus(record.id)} checkedChildren='上架' unCheckedChildren='下架' />
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, record: Dish) => (
        <Space>
          <Button type='link' icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Popconfirm
            title='确认删除该菜品？'
            onConfirm={() => handleDelete(record.id)}
            okText='删除'
            cancelText='取消'
          >
            <Button type='link' danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Card
        title='菜品管理'
        extra={
          <Button type='primary' icon={<PlusOutlined />} onClick={handleAdd}>
            新增菜品
          </Button>
        }
      >
        <Table
          columns={columns}
          dataSource={dishes}
          rowKey='id'
          loading={loading}
          pagination={{ pageSize: 10 }}
          rowClassName={(record) => (!record.isActive ? 'bg-gray-50 opacity-60' : '')}
        />
      </Card>

      <Modal
        title={editingDish ? '编辑菜品' : '新增菜品'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout='vertical' onFinish={handleSave}>
          <Form.Item name='name' label='菜品名称' rules={[{ required: true, message: '请输入菜品名称' }]}>
            <Input placeholder='请输入菜品名称' />
          </Form.Item>
          <Form.Item name='price' label='价格' rules={[{ required: true, message: '请输入价格' }]}>
            <InputNumber style={{ width: '100%' }} min={0} precision={2} placeholder='请输入价格' />
          </Form.Item>
          <Form.Item name='stock' label='库存' rules={[{ required: true, message: '请输入库存' }]}>
            <InputNumber style={{ width: '100%' }} min={0} placeholder='请输入库存' />
          </Form.Item>
          <Form.Item name='categoryId' label='分类' rules={[{ required: true, message: '请选择分类' }]}>
            <Select placeholder='请选择分类'>
              {categories.map((cat) => (
                <Select.Option key={cat.id} value={cat.id}>
                  {cat.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name='image' label='图片链接'>
            <Input placeholder='请输入图片链接' />
          </Form.Item>
          <Form.Item name='description' label='描述'>
            <Input.TextArea rows={3} placeholder='请输入菜品描述' />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type='primary' htmlType='submit'>
                保存
              </Button>
              <Button onClick={() => setModalOpen(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
