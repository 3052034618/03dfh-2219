## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        A["React SPA 移动端 App"]
        A1["仪表盘主页"]
        A2["异常自查页"]
        A3["求助与建议页"]
    end
    subgraph "数据层"
        B["Mock 数据服务"]
        B1["车辆与任务数据"]
        B2["温度模拟数据"]
        B3["停车点与调度数据"]
    end
    subgraph "状态管理"
        C["React Context + useReducer"]
        C1["温度状态"]
        C2["自查步骤状态"]
        C3["警报状态"]
    end
    A1 --> C
    A2 --> C
    A3 --> C
    C --> B
```

## 2. 技术说明

- **前端**：React@18 + Tailwind CSS@3 + Vite
- **初始化工具**：Vite (npm create vite@latest)
- **后端**：无（纯前端 Mock 数据模拟）
- **数据库**：无（使用内存 Mock 数据，模拟温度变化和任务信息）
- **语音功能**：Web Speech API (SpeechSynthesis) 用于语音播报提醒
- **状态管理**：React Context + useReducer，轻量级方案
- **动画**：CSS Transitions + Keyframes，减少依赖
- **图标**：内联 SVG 图标，避免外部图标库依赖

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/` | 仪表盘主页：温度大屏、任务卡片、安全线 |
| `/check` | 异常自查页：三步检查卡片、证据上传 |
| `/help` | 求助与建议页：调度联系、停车点、风险提示 |

## 4. API 定义

无后端 API，全部使用 Mock 数据。关键数据结构定义如下：

```typescript
interface VehicleTask {
  vehicleId: string
  licensePlate: string
  origin: string
  destination: string
  cargoType: string
  tempMin: number
  tempMax: number
  currentTemp: number
  dispatchName: string
  dispatchPhone: string
}

interface TempReading {
  timestamp: number
  value: number
  status: "normal" | "warning" | "danger"
}

interface CheckStep {
  id: number
  title: string
  description: string
  completed: boolean
  result: "normal" | "abnormal" | null
  evidence: { type: "photo" | "voice"; data: string } | null
}

interface ParkingSpot {
  name: string
  distance: number
  direction: string
  type: string
}

interface CargoRisk {
  level: "low" | "medium" | "high"
  cargoType: string
  overTempDuration: number
  suggestion: string
}
```

## 5. 服务器架构图

不适用（纯前端项目）

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    VehicleTask ||--o{ TempReading : has
    VehicleTask ||--o{ CheckStep : triggers
    VehicleTask ||--|| DispatchInfo : assigned
    VehicleTask {
        string vehicleId PK
        string licensePlate
        string origin
        string destination
        string cargoType
        float tempMin
        float tempMax
    }
    TempReading {
        int timestamp PK
        float value
        string status
    }
    CheckStep {
        int id PK
        string title
        boolean completed
        string result
    }
    DispatchInfo {
        string name
        string phone
    }
```

### 6.2 数据定义语言

使用 TypeScript 接口定义 Mock 数据，无数据库 DDL。

Mock 数据示例：
- 车辆任务：京A·12345，北京→上海，冷冻海鲜，-18℃~-15℃
- 温度模拟：正常 -17℃ → 逐步升温至 -14℃（触发异常）
- 停车点：3个模拟服务区
- 调度员：张调度，400-xxx-xxxx
