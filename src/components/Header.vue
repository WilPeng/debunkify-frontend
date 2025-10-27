<template>
  <header class="header-container">
    <div class="logo-image" @click="navigateToHome"></div>
    
    <!-- 移动端菜单按钮 -->
    <button 
      class="mobile-menu-button" 
      @click="toggleMenu"
      aria-label="Toggle menu"
    >
      <span class="bar" :class="{ 'bar-1-active': isMenuOpen }"></span>
      <span class="bar" :class="{ 'bar-2-active': isMenuOpen }"></span>
      <span class="bar" :class="{ 'bar-3-active': isMenuOpen }"></span>
    </button>
    
    <!-- 导航菜单 -->
    <nav 
      class="navigation-menu" 
      :class="{ 'menu-open': isMenuOpen }"
      aria-label="Main navigation"
    >
      <div 
        class="menu-item" 
        v-for="(item, index) in menuItems" 
        :key="index"
        @click="handleMenuItemClick(item)"
        :class="{ 'active-menu-item': isActive(item.route) }"
      >
        <div class="menu-text">
          <span class="menu-span">{{ item.label }}</span>
        </div>
      </div>
    </nav>
  </header>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from "vue-router";
const router = useRouter()
const route = useRoute()

const emit = defineEmits(['logo-click', 'menu-item-click'])

const menuItems = [
  { label: '首页', route: '/' },
  { label: '新闻检测', route: '/news-verify' },
  { label: '案例库', route: '/case-liberary' },
  { label: '论坛', route: '/Forum' },
  { label: '个人中心', route: '/Profile' }
]

const isMenuOpen = ref(false)
const isMobile = ref(false)

const isActive = (menuRoute) => {
  return route.path === menuRoute
}

const toggleMenu = () => {
  isMenuOpen.value = !isMenuOpen.value
}

const navigateToHome = () => {
  router.push('/')
  isMenuOpen.value = false
}

const handleMenuItemClick = (item) => {
  router.push(item.route)
  emit('menu-item-click', item.label)
  isMenuOpen.value = false
}

const checkScreenSize = () => {
  isMobile.value = window.innerWidth < 768
  if (!isMobile.value) {
    isMenuOpen.value = false
  }
}

onMounted(() => {
  checkScreenSize()
  window.addEventListener('resize', checkScreenSize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', checkScreenSize)
})
</script>

<style scoped>
.header-container {
  position: relative;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 5%;
  background-color: white;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  z-index: 100;
}

.logo-image {
  width: 48px;
  height: 35px;
  background-image: url('https://img.js.design/assets/element/js_s6dxxAk-VR5/image/94c69fd2d82023c652bc980660064dd97fd25f86.png');
  background-size: contain;
  background-repeat: no-repeat;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.logo-image:hover {
  transform: scale(1.05);
}

.mobile-menu-button {
  display: none;
  flex-direction: column;
  justify-content: space-around;
  width: 30px;
  height: 25px;
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 0;
  z-index: 101;
}

.bar {
  width: 100%;
  height: 3px;
  background: #121317;
  transition: all 0.3s ease;
  transform-origin: left center;
}

.bar-1-active {
  transform: rotate(45deg) translate(1px, -1px);
}

.bar-2-active {
  opacity: 0;
}

.bar-3-active {
  transform: rotate(-45deg) translate(1px, 1px);
}

.navigation-menu {
  display: flex;
  gap: 40px;
}

.menu-item {
  position: relative;
  color: #121317;
  font-size: 16px;
  font-weight: 700;
  font-family: "Montserrat-Bold";
  cursor: pointer;
  transition: color 0.3s ease;
}

.menu-item:hover, .active-menu-item {
  color: #0149ff;
}

.menu-item::after {
  content: '';
  position: absolute;
  bottom: -5px;
  left: 0;
  width: 0;
  height: 2px;
  background: #0149ff;
  transition: width 0.3s ease;
}

.menu-item:hover::after, .active-menu-item::after {
  width: 100%;
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .navigation-menu {
    gap: 30px;
  }
}

@media (max-width: 768px) {
  .mobile-menu-button {
    display: flex;
  }
  
  .navigation-menu {
    position: fixed;
    top: 0;
    right: -100%;
    width: 70%;
    max-width: 300px;
    height: 100vh;
    background: white;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 30px;
    box-shadow: -5px 0 15px rgba(0, 0, 0, 0.1);
    transition: right 0.3s ease;
  }
  
  .navigation-menu.menu-open {
    right: 0;
  }
  
  .menu-item {
    font-size: 18px;
    padding: 10px 0;
  }
  
  .menu-item::after {
    bottom: 5px;
  }
}
</style>