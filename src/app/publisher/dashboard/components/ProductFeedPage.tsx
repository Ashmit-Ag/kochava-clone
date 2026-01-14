"use client";
import { useEffect, useState } from 'react';
import { Card, Text, Table, Badge, Group, Skeleton } from '@mantine/core';
import { useSession } from 'next-auth/react';
import { showNotification } from '@/app/utils/notificationManager';
import { IconPhoto, IconGift, IconCoin, IconExternalLink, IconTag } from '@tabler/icons-react';
import Image from 'next/image';

interface Product {
  id: number;
  name: string;
  offer_name: string;
  price: number;
  currency: string;
  url: string;
  image_url: string;
}

export default function ProductFeedPage() {
  const { data: session } = useSession();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError(null);
      try {
        let publisher_id = session?.user?.id;
        if (!publisher_id && session?.user?.email) {
          const res = await fetch(`/api/publisher/id?email=${encodeURIComponent(session.user.email)}`);
          if (res.ok) {
            const data = await res.json();
            publisher_id = data.id;
          }
        }
        if (!publisher_id) {
          setError('You must be logged in as a publisher to view the product feed.');
          setLoading(false);
          return;
        }
        const res = await fetch(`/api/offers/product-feed?publisher_id=${publisher_id}`);
        if (!res.ok) throw new Error('Failed to fetch product feed');
        const data = await res.json();
        setProducts(data);
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : 'Failed to fetch product feed';
        setError(msg);
        showNotification({
          title: '⚠️ Error',
          message: msg,
          withClose: false
        });
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [session]);

  if (loading) return (
    <p>
    Loading
    </p>
  );
  if (error) return null;

  return (
    <Card withBorder>
      {products.length === 0 ? (
        <Text>No products found.</Text>
      ) : (
        <Table withTableBorder>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Image</Table.Th>
              <Table.Th>Name</Table.Th>
              <Table.Th>Offer</Table.Th>
              <Table.Th>Price</Table.Th>
              <Table.Th>Link</Table.Th>
            </Table.Tr>
          </Table.Thead>
  
          <Table.Tbody>
            {products.map((product) => (
              <Table.Tr key={product.id}>
                <Table.Td>
                  <Image
                    src={product.image_url}
                    alt={product.name}
                    width={48}
                    height={48}
                  />
                </Table.Td>
  
                <Table.Td>
                  <Text fw={500}>{product.name}</Text>
                </Table.Td>
  
                <Table.Td>{product.offer_name}</Table.Td>
  
                <Table.Td>
                  {product.price} {product.currency}
                </Table.Td>
  
                <Table.Td>
                  {product.url && product.url.startsWith('http') ? (
                    <a
                      href={product.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View
                    </a>
                  ) : (
                    <Text size="sm" c="dimmed">
                      N/A
                    </Text>
                  )}
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      )}
    </Card>
  );
  
}
