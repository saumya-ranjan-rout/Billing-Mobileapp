import React, { useEffect, useState } from 'react'
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
} from 'react-native'
import {
  Home,
  Users,
  UserCircle,
  UserCog,
  ShoppingCart,
  Receipt,
  BadgePercent,
  LineChart,
  Settings,
  X,
  CreditCard,
  Package,
  User as UserIcon,
} from 'lucide-react-native'
import { useNavigation, useRoute } from '@react-navigation/native'
import { useApi } from '../hooks/useApi'

interface SidebarProps {
  onClose: () => void
}

interface NavItem {
  name: string
  route: string
  icon: any
}

interface User {
  id: string
  name: string
  email: string
  role: string
  tenantId: string
}

const navigationItems: NavItem[] = [
  { name: 'Dashboard', route: 'Dashboard', icon: Home },
  { name: 'Users', route: 'Users', icon: Users },
  { name: 'Customers', route: 'Customers', icon: UserCircle },
  { name: 'Vendors', route: 'Vendors', icon: UserCog },
  { name: 'Products', route: 'Products', icon: Package },
  { name: 'Purchases', route: 'Purchases', icon: ShoppingCart },
  { name: 'Invoices', route: 'Invoices', icon: Receipt },
  { name: 'Billing', route: 'Subscription', icon: CreditCard },
  { name: 'Loyalty', route: 'Loyalty', icon: BadgePercent },
  { name: 'Reports', route: 'Reports', icon: LineChart },
  { name: 'Settings', route: 'Settings', icon: Settings },
  { name: 'Request', route: 'Requests', icon: UserIcon },
]

const Sidebar: React.FC<SidebarProps> = ({ onClose }) => {
  const navigation = useNavigation<any>()
  const route = useRoute()
  const [user, setUser] = useState<User | null>(null)
  const { get } = useApi<any>()

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await get('/auth/me')
        setUser(res.user)
      } catch (e) {
        console.log('User fetch failed', e)
      }
    }
    fetchUser()
  }, [])

  const filteredNavigation = navigationItems.filter((item) => {
    if (user?.role === 'professional_user') {
      return item.name !== 'Billing' && item.name !== 'Request'
    }
    return true
  })

  const handleNavigate = (routeName: string) => {
    navigation.navigate(routeName)
    onClose() // ✅ CLOSE SIDEBAR PROPERLY
  }

  return (
    <View style={styles.sidebar}>
      {/* Header */}
      <View style={styles.header}>
        <Image
          source={require('../../assets/logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <TouchableOpacity onPress={onClose}>
          <X color="#9CA3AF" size={24} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.menu}>
        {!user ? (
          <Text style={styles.loading}>Loading...</Text>
        ) : (
          filteredNavigation.map((item) => {
            const Icon = item.icon
            const isActive = route.name === item.route

            return (
              <TouchableOpacity
                key={item.name}
                style={[
                  styles.menuItem,
                  isActive && styles.menuItemActive,
                ]}
                onPress={() => handleNavigate(item.route)}
              >
                <Icon
                  size={22}
                  color={isActive ? '#fff' : '#9CA3AF'}
                  style={styles.icon}
                />
                <Text
                  style={[
                    styles.menuText,
                    isActive && styles.menuTextActive,
                  ]}
                >
                  {item.name === 'Request'
                    ? user.role === 'admin'
                      ? 'Request Professional'
                      : 'Request Business'
                    : item.name}
                </Text>
              </TouchableOpacity>
            )
          })
        )}
      </ScrollView>
    </View>
  )
}

export default Sidebar

const styles = StyleSheet.create({
 sidebar: {
  // ❌ width: 260,
  flex: 1,
  backgroundColor: '#111827',
  height: '100%',
},
  header: {
    height: 64,
    backgroundColor: '#1F2937',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  logo: {
    width: 100,
    height: 30,
  },
  menu: {
    padding: 12,
  },
  loading: {
    color: '#9CA3AF',
    padding: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 8,
  },
  menuItemActive: {
    backgroundColor: '#1F2937',
  },
  icon: {
    marginRight: 12,
  },
  menuText: {
    color: '#D1D5DB',
    fontSize: 16,
  },
  menuTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
})
